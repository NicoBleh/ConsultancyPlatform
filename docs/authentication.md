# Authentication

## Changelog

| Version | Description |
|---------|-------------|
| v0.2 | Flow 1 updated — API creates Invite doc before calling Clerk; webhook marks Invite accepted |
| v0.1 | Initial auth design — invitation flow · sign-in + session · resolver scoping |

---

## Overview

- **Provider**: Clerk
- **Sign-in method**: Email + password
- **Access model**: Invitation-only — no self-signup
- **Token strategy**: Short-lived JWT (60s) + Clerk-managed session (refresh)
- **Backend validation**: JWT verified on every GraphQL request via Fastify plugin
- **Authorization**: Role-based guards at resolver level + query scoping by `consultancyId` / `clientId`

---

## Flow 1 — Invitation

```mermaid
flowchart TD
  A([Admin]) -->|creates invite with role + metadata| B[API\nCreates Invite doc — status: pending]
  B --> C[Clerk\nGenerates invite token + sends email]
  C --> D([User receives email\nClicks invite link with token])
  D --> E[Portal — accept invite page\nUser sets password · Clerk validates token]
  E --> F[Clerk webhook → API\nupdates Invite status: accepted\nCreates User doc in MongoDB with role]
```

### Notes
- Admin creates invitations via the API, which writes an `Invite` doc then calls Clerk (`POST /v1/invitations`)
- `Invite` tracks the pending state so the UI can list, revoke, or resend invitations before the user accepts
- Invitation carries a `role` metadata field (`client` | `consultancy` | `admin`)
- On `user.created` webhook, the API marks the matching `Invite` as `accepted` (matched by email), then creates a `User` document in MongoDB and, depending on role, a `Client` or `Consultancy` profile document
- Webhook endpoint must verify the `svix-signature` header to prevent spoofing

---

## Flow 2 — Sign-in and session

```mermaid
flowchart TD
  A([User\nEnters email + password]) --> B[Clerk\nValidates credentials · issues JWT + session token]
  B --> C[Portal Next.js\nJWT in memory / httpOnly cookie]
  B --> D[Clerk session\nRefresh token · auto-rotated]
  C -->|Bearer JWT on every request| E[GraphQL API Fastify\nVerifies JWT on every request]
  D -.->|re-issues JWT silently| E
  E --> F[Apollo context\nuserId · role · consultancyId injected]
```

### Notes
- JWT is short-lived (default 60s) — never store in `localStorage`
- Clerk's frontend SDK (`@clerk/nextjs`) handles silent token refresh automatically
- Recommended storage: memory (React state) or `httpOnly` `Secure` cookie
- The Apollo context builder loads the full `User` doc from MongoDB on each request using `clerkId` from the decoded JWT

---

## Flow 3 — Resolver authorization

```mermaid
flowchart TD
  A[Incoming GraphQL request\nAuthorization: Bearer JWT] --> B[Fastify auth plugin\nVerifies JWT · decodes clerkId + role]
  B --> C[Apollo context builder\nLoads User doc · attaches userId · role · consultancyId]
  C --> D[Resolver\nrequireRole guard · scope query to role]
  D -->|wrong role| E[403 Forbidden\nGraphQL error thrown]
  D -->|allowed| F[Scoped DB query\nFiltered by consultancyId or clientId from context]
```

### Notes
- Every resolver calls `requireRole()` before any DB access
- Queries are always scoped to the caller's `consultancyId` or `clientId` from context — cross-tenant data leakage is impossible by design
- Admin role bypasses scoping and has full collection access

---

## Code sketches

### Fastify auth plugin

```js
import fp from 'fastify-plugin';
import { createClerkClient } from '@clerk/backend';

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

export default fp(async (fastify) => {
  fastify.decorateRequest('auth', null);

  fastify.addHook('onRequest', async (request) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return;

    const payload = await clerk.verifyToken(token);
    request.auth = {
      clerkId: payload.sub,
      role: payload.metadata?.role,
    };
  });
});
```

---

### Apollo context builder

```js
import User from './models/User.js';

export async function buildContext({ request }) {
  const { clerkId, role } = request.auth ?? {};
  if (!clerkId) return { user: null };

  const user = await User.findOne({ clerkId }).lean();
  return {
    userId: user._id,
    role: user.role,
    consultancyId: user.consultancyId ?? null,
    clientId: user.clientId ?? null,
  };
}
```

---

### `requireRole()` guard

```js
import { GraphQLError } from 'graphql';

export function requireRole(context, ...allowedRoles) {
  if (!context.userId) {
    throw new GraphQLError('Unauthenticated', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  if (!allowedRoles.includes(context.role)) {
    throw new GraphQLError('Forbidden', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}
```

---

### Resolver example — scoped by role

```js
export const projectResolvers = {
  Query: {
    projects: async (_, __, context) => {
      requireRole(context, 'consultancy', 'admin');

      const filter = context.role === 'admin'
        ? {}
        : { consultancyId: context.consultancyId };

      return Project.find(filter).lean();
    },

    myProjects: async (_, __, context) => {
      requireRole(context, 'client');
      return Project.find({ clientId: context.clientId }).lean();
    },
  },
};
```

---

### Clerk webhook handler (user.created)

```js
import { Webhook } from 'svix';
import User from './models/User.js';
import Consultancy from './models/Consultancy.js';
import Client from './models/Client.js';

export async function handleClerkWebhook(request, reply) {
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
  const evt = wh.verify(request.rawBody, request.headers);

  if (evt.type === 'user.created') {
    const { id: clerkId, email_addresses, first_name, last_name, public_metadata } = evt.data;
    const role = public_metadata?.role ?? 'client';

    // Mark the matching invite as accepted
    await Invite.findOneAndUpdate(
      { email: email_addresses[0].email_address, status: 'pending' },
      { status: 'accepted' },
    );

    await User.create({
      clerkId,
      email: email_addresses[0].email_address,
      name: `${first_name} ${last_name}`.trim(),
      role,
      consultancyId: public_metadata?.consultancyId ?? null,
      clientId:      public_metadata?.clientId ?? null,
    });
  }

  reply.send({ received: true });
}
```

---

## Environment variables required

```env
CLERK_SECRET_KEY=sk_live_...
CLERK_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
```
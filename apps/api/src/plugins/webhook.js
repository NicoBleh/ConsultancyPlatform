import { Webhook } from 'svix';
import User from '../models/User.js';
import Invite from '../models/Invite.js';

// No fp() wrapper — keeps the content type parser scoped to this plugin only,
// so it doesn't override Fastify's default JSON parser for the GraphQL route.
export default async function webhookPlugin(fastify) {
  fastify.addContentTypeParser(
    'application/json',
    { parseAs: 'string' },
    (_, body, done) => done(null, body),
  );

  fastify.post('/webhooks/clerk', async (request, reply) => {
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    let evt;
    try {
      evt = wh.verify(request.body, request.headers);
    } catch {
      return reply.status(400).send({ error: 'Invalid signature' });
    }

    if (evt.type === 'user.created') {
      const { id: clerkId, email_addresses, first_name, last_name, public_metadata } = evt.data;
      const role = public_metadata?.role ?? 'client';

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
        clientId: public_metadata?.clientId ?? null,
      });
    }

    reply.send({ received: true });
  });
}

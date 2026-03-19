import fp from 'fastify-plugin';
import { createClerkClient, verifyToken } from '@clerk/backend';

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

export default fp(async (fastify) => {
  fastify.decorateRequest('auth', null);

  fastify.addHook('onRequest', async (request) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return;

    try {
      const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
      request.auth = {
        clerkId: payload.sub,
        role: payload.metadata?.role,
      };
    } catch {
      // invalid token — context will be unauthenticated
    }
  });
});

export { clerk };

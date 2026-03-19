import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ApolloServer } from '@apollo/server';
import fastifyApollo, { fastifyApolloDrainPlugin } from '@as-integrations/fastify';
import { connectDB } from './db.js';
import authPlugin from './plugins/auth.js';
import webhookPlugin from './plugins/webhook.js';
import { buildContext } from './graphql/context.js';
import { resolvers } from './graphql/resolvers/index.js';
import { typeDefs } from './graphql/schema.js';

const fastify = Fastify({ logger: true });

const apollo = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [fastifyApolloDrainPlugin(fastify)],
});

await connectDB();
await apollo.start();

await fastify.register(cors, { origin: process.env.CORS_ORIGIN ?? '*' });
await fastify.register(authPlugin);
await fastify.register(webhookPlugin);
await fastify.register(fastifyApollo(apollo), {
  path: '/graphql',
  context: (request) => buildContext(request),
});

await fastify.listen({ port: Number(process.env.PORT ?? 4000), host: '0.0.0.0' });

import { ApolloServer } from '@apollo/server';
import { typeDefs } from '../graphql/schema.js';
import { resolvers } from '../graphql/resolvers/index.js';
import mongoose from 'mongoose';

/** Spin up a test Apollo server (no Fastify, no drain plugin needed). */
export async function createTestServer() {
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  return server;
}

/** Build a GraphQL context for a consultancy user. */
export function consultancyContext(overrides = {}) {
  return {
    userId:        new mongoose.Types.ObjectId(),
    role:          'consultancy',
    consultancyId: new mongoose.Types.ObjectId(),
    clientId:      null,
    ...overrides,
  };
}

/** Build a GraphQL context for a client user. */
export function clientContext(overrides = {}) {
  return {
    userId:        new mongoose.Types.ObjectId(),
    role:          'client',
    consultancyId: null,
    clientId:      new mongoose.Types.ObjectId(),
    ...overrides,
  };
}

/** Build a GraphQL context for an admin user. */
export function adminContext(overrides = {}) {
  return {
    userId:        new mongoose.Types.ObjectId(),
    role:          'admin',
    consultancyId: null,
    clientId:      null,
    ...overrides,
  };
}

/** Unauthenticated context. */
export function anonContext() {
  return { userId: null, role: null, consultancyId: null, clientId: null };
}

/** Execute an operation and return the result body. */
export async function gql(server, query, { variables, context } = {}) {
  const res = await server.executeOperation(
    { query, variables },
    { contextValue: context ?? anonContext() },
  );
  // Unwrap the incremental delivery union
  const body = res.body.kind === 'single' ? res.body.singleResult : res.body;
  return body;
}

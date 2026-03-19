import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTestServer, consultancyContext, clientContext, adminContext, anonContext, gql } from '../helpers.js';
import Client from '../../models/Client.js';
import mongoose from 'mongoose';

const CREATE = `
  mutation CreateClient($input: CreateClientInput!) {
    createClient(input: $input) { id companyName }
  }
`;

const LIST = `
  query { clients { id companyName } }
`;

let server;
beforeAll(async () => { server = await createTestServer(); });
afterAll(async ()  => { await server.stop(); });

describe('createClient', () => {
  it('creates a client scoped to the consultancy from context', async () => {
    const ctx = consultancyContext();
    const { data } = await gql(server, CREATE, {
      variables: { input: { companyName: 'Acme Corp' } },
      context: ctx,
    });

    expect(data.createClient.companyName).toBe('Acme Corp');

    const doc = await Client.findById(data.createClient.id).lean();
    expect(doc.consultancyId.toString()).toBe(ctx.consultancyId.toString());
  });

  it('forbids client role', async () => {
    const { errors } = await gql(server, CREATE, {
      variables: { input: { companyName: 'Acme Corp' } },
      context: clientContext(),
    });
    expect(errors[0].extensions.code).toBe('FORBIDDEN');
  });

  it('rejects unauthenticated requests', async () => {
    const { errors } = await gql(server, CREATE, {
      variables: { input: { companyName: 'Acme Corp' } },
      context: anonContext(),
    });
    expect(errors[0].extensions.code).toBe('UNAUTHENTICATED');
  });
});

describe('clients query', () => {
  it('returns only clients belonging to the consultancy', async () => {
    const ctxA = consultancyContext();
    const ctxB = consultancyContext();

    await Client.create({ companyName: 'Alpha', consultancyId: ctxA.consultancyId });
    await Client.create({ companyName: 'Beta',  consultancyId: ctxA.consultancyId });
    await Client.create({ companyName: 'Gamma', consultancyId: ctxB.consultancyId });

    const { data } = await gql(server, LIST, { context: ctxA });

    expect(data.clients).toHaveLength(2);
    expect(data.clients.map((c) => c.companyName).sort()).toEqual(['Alpha', 'Beta']);
  });

  it('admin sees all clients across consultancies', async () => {
    const ctxA = consultancyContext();
    const ctxB = consultancyContext();

    await Client.create({ companyName: 'Alpha', consultancyId: ctxA.consultancyId });
    await Client.create({ companyName: 'Gamma', consultancyId: ctxB.consultancyId });

    const { data } = await gql(server, LIST, { context: adminContext() });

    expect(data.clients).toHaveLength(2);
  });

  it('forbids client role', async () => {
    const { errors } = await gql(server, LIST, { context: clientContext() });
    expect(errors[0].extensions.code).toBe('FORBIDDEN');
  });
});

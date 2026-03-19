import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTestServer, consultancyContext, clientContext, anonContext, gql } from '../helpers.js';
import Offer from '../../models/Offer.js';
import Client from '../../models/Client.js';
import mongoose from 'mongoose';

const CREATE_OFFER = `
  mutation CreateOffer($input: CreateOfferInput!) {
    createOffer(input: $input) {
      id
      title
      totalAmount
      status
      currency
    }
  }
`;

const SEND_OFFER = `
  mutation SendOffer($id: ID!) {
    sendOffer(id: $id) { id status }
  }
`;

const CONVERT_OFFER = `
  mutation ConvertOfferToProject($id: ID!) {
    convertOfferToProject(id: $id) { id title status }
  }
`;

const LIST_OFFERS = `
  query Offers { offers { id title } }
`;

const ITEMS = [
  { type: 'service', serviceName: 'Strategy Workshop', quantity: 2, unitPrice: 1500 },
  { type: 'report',  serviceName: 'Market Analysis',   quantity: 1, unitPrice: 3000 },
];

let server;
beforeAll(async () => { server = await createTestServer(); });
afterAll(async ()  => { await server.stop(); });

async function createOffer(ctx, overrides = {}) {
  const clientDoc = await Client.create({
    companyName: 'Test Client',
    consultancyId: ctx.consultancyId,
  });
  const { data } = await gql(server, CREATE_OFFER, {
    variables: {
      input: { clientId: clientDoc._id.toString(), title: 'Test Offer', items: ITEMS, ...overrides },
    },
    context: ctx,
  });
  return { offer: data.createOffer, clientId: clientDoc._id.toString() };
}

describe('createOffer', () => {
  it('calculates totalAmount from line items', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    // 2 × 1500 + 1 × 3000 = 6000
    expect(offer.totalAmount).toBe(6000);
    expect(offer.status).toBe('draft');
  });

  it('persists subtotals on each item', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    const doc = await Offer.findById(offer.id).lean();
    expect(doc.items[0].subtotal).toBe(3000); // 2 × 1500
    expect(doc.items[1].subtotal).toBe(3000); // 1 × 3000
  });

  it('scopes offer to the consultancy from context', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    const doc = await Offer.findById(offer.id).lean();
    expect(doc.consultancyId.toString()).toBe(ctx.consultancyId.toString());
  });

  it('forbids client role', async () => {
    const ctx = consultancyContext();
    const clientDoc = await Client.create({ companyName: 'C', consultancyId: ctx.consultancyId });
    const { errors } = await gql(server, CREATE_OFFER, {
      variables: { input: { clientId: clientDoc._id.toString(), title: 'X', items: ITEMS } },
      context: clientContext(),
    });
    expect(errors[0].extensions.code).toBe('FORBIDDEN');
  });
});

describe('sendOffer', () => {
  it('transitions status from draft to sent', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    const { data } = await gql(server, SEND_OFFER, {
      variables: { id: offer.id },
      context: ctx,
    });
    expect(data.sendOffer.status).toBe('sent');
  });
});

describe('convertOfferToProject', () => {
  it('throws if offer is not accepted', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    const { errors } = await gql(server, CONVERT_OFFER, {
      variables: { id: offer.id },
      context: ctx,
    });
    expect(errors[0].extensions.code).toBe('BAD_REQUEST');
  });

  it('creates a project when offer is accepted', async () => {
    const ctx = consultancyContext();
    const { offer } = await createOffer(ctx);

    await Offer.findByIdAndUpdate(offer.id, { status: 'accepted' });

    const { data } = await gql(server, CONVERT_OFFER, {
      variables: { id: offer.id },
      context: ctx,
    });

    expect(data.convertOfferToProject.title).toBe('Test Offer');
    expect(data.convertOfferToProject.status).toBe('draft');
  });
});

describe('offers query scoping', () => {
  it('consultancy user only sees their own offers', async () => {
    const ctxA = consultancyContext();
    const ctxB = consultancyContext();

    await createOffer(ctxA);
    await createOffer(ctxA);
    await createOffer(ctxB);

    const { data } = await gql(server, LIST_OFFERS, { context: ctxA });
    expect(data.offers).toHaveLength(2);
  });
});

import 'dotenv/config';
import mongoose from 'mongoose';
import { ApolloServer } from '@apollo/server';
import { verifyToken, createClerkClient } from '@clerk/backend';
import { buildContext } from '../src/graphql/context.js';
import { resolvers } from '../src/graphql/resolvers/index.js';
import { typeDefs } from '../src/graphql/schema.js';

// ── Connection cache (survives warm invocations) ────────────────────────────
let apolloServer = null;

async function getServer() {
  if (apolloServer) return apolloServer;

  // DB
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  }

  // Apollo
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  apolloServer = server;
  return server;
}

// ── CORS helpers ────────────────────────────────────────────────────────────
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? '*';

function corsHeaders(origin) {
  const allowed = CORS_ORIGIN === '*' ? '*' : CORS_ORIGIN;
  return {
    'Access-Control-Allow-Origin':  allowed,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

// ── Auth helper ─────────────────────────────────────────────────────────────
async function extractAuth(req) {
  const token = req.headers['authorization']?.replace('Bearer ', '');
  if (!token) return null;
  try {
    const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
    return { clerkId: payload.sub };
  } catch {
    return null;
  }
}

// ── Handler ─────────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  const headers = corsHeaders(req.headers['origin']);

  // Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  try {
    const server = await getServer();

    const auth = await extractAuth(req);
    const fakeRequest = { auth };

    // Vercel pre-parses the body; fall back to stream reading if not available.
    let parsedBody = req.body;
    if (parsedBody === undefined) {
      const raw = await new Promise((resolve) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
      });
      parsedBody = raw ? JSON.parse(raw) : undefined;
    }

    const httpGraphQLResponse = await server.executeHTTPGraphQLRequest({
      httpGraphQLRequest: {
        method:  req.method.toUpperCase(),
        headers: { entries: () => Object.entries(req.headers) },
        search:  new URL(req.url, 'http://localhost').search,
        body:    parsedBody,
      },
      context: () => buildContext(fakeRequest),
    });

    const status = httpGraphQLResponse.status ?? 200;
    res.writeHead(status, {
      ...headers,
      ...Object.fromEntries(httpGraphQLResponse.headers),
    });

    if (httpGraphQLResponse.body.kind === 'complete') {
      res.end(httpGraphQLResponse.body.string);
    } else {
      for await (const chunk of httpGraphQLResponse.body.asyncIterator) {
        res.write(chunk);
      }
      res.end();
    }
  } catch (err) {
    console.error('GraphQL handler error:', err);
    res.writeHead(500, { ...headers, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ errors: [{ message: 'Internal server error' }] }));
  }
}

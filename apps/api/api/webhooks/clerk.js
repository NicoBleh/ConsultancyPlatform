import 'dotenv/config';
import mongoose from 'mongoose';
import { Webhook } from 'svix';
import User from '../../src/models/User.js';
import Invite from '../../src/models/Invite.js';

// Disable Vercel's automatic body parsing — we need the raw body for Svix verification.
export const config = { api: { bodyParser: false } };

async function ensureDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  }
}

function rawBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end();
    return;
  }

  const body = await rawBody(req);

  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
  let evt;
  try {
    evt = wh.verify(body, req.headers);
  } catch {
    res.status(400).json({ error: 'Invalid signature' });
    return;
  }

  if (evt.type === 'user.created') {
    await ensureDB();

    const { id: clerkId, email_addresses, first_name, last_name, public_metadata } = evt.data;
    const role = public_metadata?.role ?? 'client';

    await Invite.findOneAndUpdate(
      { email: email_addresses[0].email_address, status: 'pending' },
      { status: 'accepted' },
    );

    await User.create({
      clerkId,
      email:          email_addresses[0].email_address,
      name:           `${first_name} ${last_name}`.trim(),
      role,
      consultancyId:  public_metadata?.consultancyId ?? null,
      clientId:       public_metadata?.clientId      ?? null,
    });
  }

  res.status(200).json({ received: true });
}

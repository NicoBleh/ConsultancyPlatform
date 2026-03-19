/**
 * Links a user to a consultancy by email.
 * Usage: node src/scripts/link-user.js <email> <consultancy-name>
 * Example: node src/scripts/link-user.js nico@example.com "Alpha Strategy Group"
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import User from '../models/User.js';
import Consultancy from '../models/Consultancy.js';

const [email, consultancyName] = process.argv.slice(2);

if (!email || !consultancyName) {
  console.error('Usage: node src/scripts/link-user.js <email> <consultancy-name>');
  process.exit(1);
}

await connectDB();

const consultancy = await Consultancy.findOne({ companyName: consultancyName }).lean();
if (!consultancy) {
  const all = await Consultancy.find({}, 'companyName').lean();
  console.error(`Consultancy "${consultancyName}" not found.`);
  console.error('Available:', all.map(c => c.companyName).join(', '));
  process.exit(1);
}

const user = await User.findOneAndUpdate(
  { email },
  { consultancyId: consultancy._id, role: 'consultancy' },
  { new: true },
).lean();

if (!user) {
  console.error(`User "${email}" not found.`);
  process.exit(1);
}

console.log(`✓ Linked ${user.name} (${user.email}) → ${consultancy.companyName}`);

await mongoose.disconnect();

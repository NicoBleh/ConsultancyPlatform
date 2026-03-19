import { Schema, model } from 'mongoose';

const InviteSchema = new Schema({
  consultancyId:     { type: Schema.Types.ObjectId, ref: 'Consultancy', default: null },
  clientId:          { type: Schema.Types.ObjectId, ref: 'Client', default: null }, // set when inviting a client employee
  email:             { type: String, required: true },
  role:              { type: String, enum: ['client', 'consultancy', 'admin'], required: true },
  clerkInvitationId: { type: String, required: true, unique: true },
  status:            { type: String, enum: ['pending', 'accepted', 'expired', 'revoked'], default: 'pending' },
  expiresAt:         { type: Date },
  invitedAt:         { type: Date, default: Date.now },
}, { timestamps: true });

export default model('Invite', InviteSchema);

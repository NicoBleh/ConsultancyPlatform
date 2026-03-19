import { Schema, model } from 'mongoose';

const UserSchema = new Schema({
  clerkId:       { type: String, required: true, unique: true },
  email:         { type: String, required: true },
  name:          { type: String, required: true },
  role:          { type: String, enum: ['client', 'consultancy', 'admin'], required: true },
  consultancyId: { type: Schema.Types.ObjectId, ref: 'Consultancy', default: null },
  clientId:      { type: Schema.Types.ObjectId, ref: 'Client', default: null },
}, { timestamps: true });

export default model('User', UserSchema);

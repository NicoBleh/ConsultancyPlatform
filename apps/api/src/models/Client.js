import { Schema, model } from 'mongoose';

const ClientSchema = new Schema({
  consultancyId: { type: Schema.Types.ObjectId, ref: 'Consultancy', required: true },
  companyName:   { type: String, required: true },
  status:        { type: String, enum: ['active', 'inactive'], default: 'active' },
  onboardedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

export default model('Client', ClientSchema);

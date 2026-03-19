import { Schema, model } from 'mongoose';

const ServiceSchema = new Schema({
  consultancyId:    { type: Schema.Types.ObjectId, ref: 'Consultancy', required: true },
  type:             { type: String, enum: ['report', 'recommendation', 'document', 'service'], default: 'service' },
  name:             { type: String, required: true },
  description:      { type: String },
  defaultUnitPrice: { type: Number, required: true, min: 0 },
  currency:         { type: String, default: 'EUR' },
  active:           { type: Boolean, default: true },
}, { timestamps: true });

export default model('Service', ServiceSchema);

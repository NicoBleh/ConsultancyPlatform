import { Schema, model } from 'mongoose';

const OfferItemSchema = new Schema({
  serviceId:   { type: Schema.Types.ObjectId, ref: 'Service', default: null }, // source catalog item
  type:        { type: String, enum: ['report', 'recommendation', 'document', 'service'], default: 'service' },
  serviceName: { type: String, required: true },
  description: { type: String },
  quantity:    { type: Number, required: true, min: 0 },
  unitPrice:   { type: Number, required: true, min: 0 }, // snapshot — not affected by later Service price changes
  subtotal:    { type: Number, required: true }, // quantity * unitPrice
}, { _id: false });

const OfferSchema = new Schema({
  consultancyId: { type: Schema.Types.ObjectId, ref: 'Consultancy', required: true },
  clientId:      { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  projectId:     { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  title:         { type: String, required: true },
  items:         [OfferItemSchema],
  totalAmount:   { type: Number, required: true, default: 0 },
  currency:      { type: String, default: 'EUR' },
  status:        { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
  validUntil:    { type: Date },
  notes:         { type: String },
}, { timestamps: true });

export default model('Offer', OfferSchema);

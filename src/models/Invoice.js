import { Schema, model } from 'mongoose';

const InvoiceSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  clientId:  { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  amount:    { type: Number, required: true },
  currency:  { type: String, default: 'EUR' },
  status:    { type: String, enum: ['draft', 'sent', 'paid', 'overdue'], default: 'draft' },
  dueDate:   { type: Date },
}, { timestamps: true });

export default model('Invoice', InvoiceSchema);

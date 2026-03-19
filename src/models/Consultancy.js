import { Schema, model } from 'mongoose';

const ConsultancySchema = new Schema({
  companyName: { type: String, required: true },
  industry:    { type: String },
  specialisms: [{ type: String }],
}, { timestamps: true });

export default model('Consultancy', ConsultancySchema);

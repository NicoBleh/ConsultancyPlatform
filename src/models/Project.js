import { Schema, model } from 'mongoose';

const ProjectSchema = new Schema({
  consultancyId: { type: Schema.Types.ObjectId, ref: 'Consultancy', required: true },
  clientId:      { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  title:         { type: String, required: true },
  status:        { type: String, enum: ['draft', 'active', 'complete'], default: 'draft' },
  startDate:     { type: Date },
  endDate:       { type: Date },
}, { timestamps: true });

export default model('Project', ProjectSchema);

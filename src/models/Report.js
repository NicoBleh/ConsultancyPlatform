import { Schema, model } from 'mongoose';

const ReportSchema = new Schema({
  projectId:   { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  authorId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  content:     { type: String },
  status:      { type: String, enum: ['draft', 'published'], default: 'draft' },
  publishedAt: { type: Date },
}, { timestamps: true });

export default model('Report', ReportSchema);

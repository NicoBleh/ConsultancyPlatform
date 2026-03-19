import { Schema, model } from 'mongoose';

const DocumentSchema = new Schema({
  projectId:  { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name:       { type: String, required: true },
  url:        { type: String, required: true },
  type:       { type: String },
  uploadedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default model('Document', DocumentSchema);

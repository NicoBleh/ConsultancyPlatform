import { Schema, model } from 'mongoose';

const RecommendationSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  authorId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  body:      { type: String },
  priority:  { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status:    { type: String, enum: ['open', 'accepted', 'dismissed'], default: 'open' },
}, { timestamps: true });

export default model('Recommendation', RecommendationSchema);

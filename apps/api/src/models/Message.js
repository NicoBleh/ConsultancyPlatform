import { Schema, model } from 'mongoose';

const MessageSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  senderId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  body:      { type: String, required: true },
  sentAt:    { type: Date, default: Date.now },
  read:      { type: Boolean, default: false },
}, { timestamps: true });

export default model('Message', MessageSchema);

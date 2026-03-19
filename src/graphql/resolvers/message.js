import Message from '../../models/Message.js';
import Project from '../../models/Project.js';
import User from '../../models/User.js';
import { requireRole } from '../requireRole.js';

export const messageResolvers = {
  Query: {
    messages: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Message.find({ projectId }).sort({ sentAt: 1 }).lean().exec();
    },
  },

  Mutation: {
    sendMessage: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Message.create({ ...input, senderId: context.userId, sentAt: new Date() });
    },

    markMessageRead: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Message.findByIdAndUpdate(id, { read: true }, { new: true }).lean().exec();
    },
  },

  Message: {
    id:      (m) => m._id.toString(),
    project: (m) => Project.findById(m.projectId).lean().exec(),
    sender:  (m) => User.findById(m.senderId).lean().exec(),
  },
};

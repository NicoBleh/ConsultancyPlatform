import Document from '../../models/Document.js';
import Project from '../../models/Project.js';
import User from '../../models/User.js';
import { requireRole } from '../requireRole.js';

export const documentResolvers = {
  Query: {
    documents: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Document.find({ projectId }).lean().exec();
    },
  },

  Mutation: {
    createDocument: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Document.create({ ...input, uploadedBy: context.userId });
    },

    deleteDocument: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      await Document.findByIdAndDelete(id);
      return id;
    },
  },

  Document: {
    id:         (d) => d._id.toString(),
    project:    (d) => Project.findById(d.projectId).lean().exec(),
    uploadedBy: (d) => User.findById(d.uploadedBy).lean().exec(),
  },
};

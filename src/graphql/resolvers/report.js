import Report from '../../models/Report.js';
import Project from '../../models/Project.js';
import User from '../../models/User.js';
import { requireRole } from '../requireRole.js';

export const reportResolvers = {
  Query: {
    reports: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Report.find({ projectId }).lean();
    },

    report: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Report.findById(id).lean();
    },
  },

  Mutation: {
    createReport: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Report.create({ ...input, authorId: context.userId });
    },

    updateReport: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Report.findOneAndUpdate(
        { _id: id, authorId: context.userId },
        input,
        { new: true },
      ).lean();
    },

    publishReport: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Report.findOneAndUpdate(
        { _id: id },
        { status: 'published', publishedAt: new Date() },
        { new: true },
      ).lean();
    },
  },

  Report: {
    id:      (r) => r._id.toString(),
    project: (r) => Project.findById(r.projectId).lean(),
    author:  (r) => User.findById(r.authorId).lean(),
  },
};

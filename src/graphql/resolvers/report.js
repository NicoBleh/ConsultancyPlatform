import Report from '../../models/Report.js';
import Project from '../../models/Project.js';
import User from '../../models/User.js';
import { requireRole } from '../requireRole.js';

export const reportResolvers = {
  Query: {
    reports: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Report.find({ projectId }).lean().exec();
    },

    report: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Report.findById(id).lean().exec();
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
      ).lean().exec();
    },

    publishReport: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Report.findOneAndUpdate(
        { _id: id },
        { status: 'published', publishedAt: new Date() },
        { new: true },
      ).lean().exec();
    },
  },

  Report: {
    id:      (r) => r._id.toString(),
    project: (r) => Project.findById(r.projectId).lean().exec(),
    author:  (r) => User.findById(r.authorId).lean().exec(),
  },
};

import Recommendation from '../../models/Recommendation.js';
import Project from '../../models/Project.js';
import User from '../../models/User.js';
import { requireRole } from '../requireRole.js';

export const recommendationResolvers = {
  Query: {
    recommendations: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Recommendation.find({ projectId }).lean().exec();
    },

    recommendation: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Recommendation.findById(id).lean().exec();
    },
  },

  Mutation: {
    createRecommendation: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Recommendation.create({ ...input, authorId: context.userId });
    },

    updateRecommendation: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      return Recommendation.findByIdAndUpdate(id, input, { new: true }).lean().exec();
    },
  },

  Recommendation: {
    id:      (r) => r._id.toString(),
    project: (r) => Project.findById(r.projectId).lean().exec(),
    author:  (r) => User.findById(r.authorId).lean().exec(),
  },
};

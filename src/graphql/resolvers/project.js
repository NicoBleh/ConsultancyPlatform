import Project from '../../models/Project.js';
import Consultancy from '../../models/Consultancy.js';
import Client from '../../models/Client.js';
import Report from '../../models/Report.js';
import Recommendation from '../../models/Recommendation.js';
import Invoice from '../../models/Invoice.js';
import Document from '../../models/Document.js';
import Message from '../../models/Message.js';
import { requireRole } from '../requireRole.js';

export const projectResolvers = {
  Query: {
    projects: async (_, { clientId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');

      if (context.role === 'client') {
        return Project.find({ clientId: context.clientId }).lean().exec();
      }
      const filter = context.role === 'admin' ? {} : { consultancyId: context.consultancyId };
      if (clientId) filter.clientId = clientId;
      return Project.find(filter).lean().exec();
    },

    project: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      const filter = { _id: id };
      if (context.role === 'consultancy') filter.consultancyId = context.consultancyId;
      if (context.role === 'client') filter.clientId = context.clientId;
      return Project.findOne(filter).lean().exec();
    },
  },

  Mutation: {
    createProject: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const consultancyId = context.role === 'admin' ? input.consultancyId : context.consultancyId;
      return Project.create({ ...input, consultancyId });
    },

    updateProject: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin'
        ? { _id: id }
        : { _id: id, consultancyId: context.consultancyId };
      return Project.findOneAndUpdate(filter, input, { new: true }).lean().exec();
    },
  },

  Project: {
    id:              (p) => p._id.toString(),
    consultancy:     (p) => Consultancy.findById(p.consultancyId).lean().exec(),
    client:          (p) => Client.findById(p.clientId).lean().exec(),
    reports:         (p) => Report.find({ projectId: p._id }).lean().exec(),
    recommendations: (p) => Recommendation.find({ projectId: p._id }).lean().exec(),
    invoices:        (p) => Invoice.find({ projectId: p._id }).lean().exec(),
    documents:       (p) => Document.find({ projectId: p._id }).lean().exec(),
    messages:        (p) => Message.find({ projectId: p._id }).lean().exec(),
  },
};

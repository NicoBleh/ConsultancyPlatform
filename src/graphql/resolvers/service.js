import Service from '../../models/Service.js';
import Consultancy from '../../models/Consultancy.js';
import { requireRole } from '../requireRole.js';

export const serviceResolvers = {
  Query: {
    services: async (_, __, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin' ? {} : { consultancyId: context.consultancyId, active: true };
      return Service.find(filter).lean();
    },

    service: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Service.findById(id).lean();
    },
  },

  Mutation: {
    createService: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const consultancyId = context.consultancyId;
      return Service.create({ ...input, consultancyId });
    },

    updateService: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin'
        ? { _id: id }
        : { _id: id, consultancyId: context.consultancyId };
      return Service.findOneAndUpdate(filter, input, { new: true }).lean();
    },
  },

  Service: {
    id:          (s) => s._id.toString(),
    consultancy: (s) => Consultancy.findById(s.consultancyId).lean(),
  },
};

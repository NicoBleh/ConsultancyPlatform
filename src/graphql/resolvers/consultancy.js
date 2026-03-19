import Consultancy from '../../models/Consultancy.js';
import User from '../../models/User.js';
import Client from '../../models/Client.js';
import Service from '../../models/Service.js';
import { requireRole } from '../requireRole.js';

export const consultancyResolvers = {
  Query: {
    consultancy: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      if (context.role === 'admin') return Consultancy.findById(id).lean().exec();
      return Consultancy.findById(context.consultancyId).lean().exec();
    },
  },

  Mutation: {
    createConsultancy: async (_, { input }, context) => {
      requireRole(context, 'admin');
      return Consultancy.create(input);
    },

    updateConsultancy: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin' ? { _id: id } : { _id: context.consultancyId };
      return Consultancy.findOneAndUpdate(filter, input, { new: true }).lean().exec();
    },
  },

  Consultancy: {
    id:       (c) => c._id.toString(),
    users:    (c) => User.find({ consultancyId: c._id }).lean().exec(),
    clients:  (c) => Client.find({ consultancyId: c._id }).lean().exec(),
    services: (c) => Service.find({ consultancyId: c._id, active: true }).lean().exec(),
  },
};

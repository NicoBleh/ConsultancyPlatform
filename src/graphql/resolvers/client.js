import Client from '../../models/Client.js';
import Consultancy from '../../models/Consultancy.js';
import User from '../../models/User.js';
import Project from '../../models/Project.js';
import { requireRole } from '../requireRole.js';

export const clientResolvers = {
  Query: {
    clients: async (_, __, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin' ? {} : { consultancyId: context.consultancyId };
      return Client.find(filter).lean().exec();
    },

    client: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      if (context.role === 'client') return Client.findById(context.clientId).lean().exec();
      return Client.findById(id).lean().exec();
    },
  },

  Mutation: {
    createClient: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const consultancyId = context.role === 'admin' ? input.consultancyId : context.consultancyId;
      return Client.create({ ...input, consultancyId });
    },

    updateClient: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin'
        ? { _id: id }
        : { _id: id, consultancyId: context.consultancyId };
      return Client.findOneAndUpdate(filter, input, { new: true }).lean().exec();
    },
  },

  Client: {
    id:          (c) => c._id.toString(),
    consultancy: (c) => Consultancy.findById(c.consultancyId).lean().exec(),
    users:       (c) => User.find({ clientId: c._id }).lean().exec(),
    projects:    (c) => Project.find({ clientId: c._id }).lean().exec(),
  },
};

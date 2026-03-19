import User from '../../models/User.js';
import Consultancy from '../../models/Consultancy.js';
import Client from '../../models/Client.js';

export const userResolvers = {
  Query: {
    me: async (_, __, context) => {
      if (!context.userId) return null;
      return User.findById(context.userId).lean();
    },
  },

  User: {
    id:          (u) => u._id.toString(),
    consultancy: (u) => u.consultancyId ? Consultancy.findById(u.consultancyId).lean() : null,
    client:      (u) => u.clientId ? Client.findById(u.clientId).lean() : null,
  },
};

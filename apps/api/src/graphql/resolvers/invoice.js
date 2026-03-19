import Invoice from '../../models/Invoice.js';
import Project from '../../models/Project.js';
import Client from '../../models/Client.js';
import { requireRole } from '../requireRole.js';

export const invoiceResolvers = {
  Query: {
    invoices: async (_, { projectId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      const filter = { projectId };
      if (context.role === 'client') filter.clientId = context.clientId;
      return Invoice.find(filter).lean().exec();
    },

    invoice: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      const filter = { _id: id };
      if (context.role === 'client') filter.clientId = context.clientId;
      return Invoice.findOne(filter).lean().exec();
    },
  },

  Mutation: {
    createInvoice: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Invoice.create(input);
    },

    updateInvoice: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Invoice.findByIdAndUpdate(id, input, { new: true }).lean().exec();
    },
  },

  Invoice: {
    id:      (i) => i._id.toString(),
    project: (i) => Project.findById(i.projectId).lean().exec(),
    client:  (i) => Client.findById(i.clientId).lean().exec(),
  },
};

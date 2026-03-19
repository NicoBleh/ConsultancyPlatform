import { GraphQLError } from 'graphql';
import Offer from '../../models/Offer.js';
import Project from '../../models/Project.js';
import Consultancy from '../../models/Consultancy.js';
import Client from '../../models/Client.js';
import Service from '../../models/Service.js';
import { requireRole } from '../requireRole.js';

function calcTotal(items) {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export const offerResolvers = {
  Query: {
    offers: async (_, { clientId }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');

      if (context.role === 'client') {
        return Offer.find({ clientId: context.clientId }).lean().exec();
      }
      const filter = context.role === 'admin' ? {} : { consultancyId: context.consultancyId };
      if (clientId) filter.clientId = clientId;
      return Offer.find(filter).lean().exec();
    },

    offer: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'client', 'admin');
      const filter = { _id: id };
      if (context.role === 'client') filter.clientId = context.clientId;
      if (context.role === 'consultancy') filter.consultancyId = context.consultancyId;
      return Offer.findOne(filter).lean().exec();
    },
  },

  Mutation: {
    createOffer: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const items = input.items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.unitPrice,
      }));
      return Offer.create({
        ...input,
        items,
        consultancyId: context.consultancyId,
        totalAmount: calcTotal(items),
      });
    },

    updateOffer: async (_, { id, input }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const update = { ...input };
      if (input.items) {
        update.items = input.items.map((item) => ({
          ...item,
          subtotal: item.quantity * item.unitPrice,
        }));
        update.totalAmount = calcTotal(update.items);
      }
      const filter = context.role === 'admin'
        ? { _id: id }
        : { _id: id, consultancyId: context.consultancyId };
      return Offer.findOneAndUpdate(filter, update, { new: true }).lean().exec();
    },

    sendOffer: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      return Offer.findByIdAndUpdate(id, { status: 'sent' }, { new: true }).lean().exec();
    },

    acceptOffer: async (_, { id }, context) => {
      requireRole(context, 'client', 'admin');
      const filter = { _id: id };
      if (context.role === 'client') filter.clientId = context.clientId;
      return Offer.findOneAndUpdate(filter, { status: 'accepted' }, { new: true }).lean().exec();
    },

    rejectOffer: async (_, { id }, context) => {
      requireRole(context, 'client', 'admin');
      const filter = { _id: id };
      if (context.role === 'client') filter.clientId = context.clientId;
      return Offer.findOneAndUpdate(filter, { status: 'rejected' }, { new: true }).lean().exec();
    },

    convertOfferToProject: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const offer = await Offer.findById(id).lean().exec();
      if (!offer) throw new GraphQLError('Offer not found', { extensions: { code: 'NOT_FOUND' } });
      if (offer.status !== 'accepted') {
        throw new GraphQLError('Offer must be accepted before converting to a project', {
          extensions: { code: 'BAD_REQUEST' },
        });
      }
      const project = await Project.create({
        consultancyId: offer.consultancyId,
        clientId:      offer.clientId,
        title:         offer.title,
        status:        'draft',
      });
      await Offer.findByIdAndUpdate(id, { projectId: project._id });
      return project.toObject();
    },
  },

  Offer: {
    id:          (o) => o._id.toString(),
    consultancy: (o) => Consultancy.findById(o.consultancyId).lean().exec(),
    client:      (o) => Client.findById(o.clientId).lean().exec(),
    project:     (o) => o.projectId ? Project.findById(o.projectId).lean().exec() : null,
  },

  OfferItem: {
    service: (item) => item.serviceId ? Service.findById(item.serviceId).lean().exec() : null,
  },
};

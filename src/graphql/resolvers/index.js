import { scalarResolvers } from './scalars.js';
import { userResolvers } from './user.js';
import { consultancyResolvers } from './consultancy.js';
import { clientResolvers } from './client.js';
import { projectResolvers } from './project.js';
import { reportResolvers } from './report.js';
import { recommendationResolvers } from './recommendation.js';
import { invoiceResolvers } from './invoice.js';
import { documentResolvers } from './document.js';
import { messageResolvers } from './message.js';
import { inviteResolvers } from './invite.js';
import { serviceResolvers } from './service.js';
import { offerResolvers } from './offer.js';

export const resolvers = {
  ...scalarResolvers,

  Query: {
    ...userResolvers.Query,
    ...consultancyResolvers.Query,
    ...clientResolvers.Query,
    ...projectResolvers.Query,
    ...reportResolvers.Query,
    ...recommendationResolvers.Query,
    ...invoiceResolvers.Query,
    ...documentResolvers.Query,
    ...messageResolvers.Query,
    ...inviteResolvers.Query,
    ...serviceResolvers.Query,
    ...offerResolvers.Query,
  },

  Mutation: {
    ...consultancyResolvers.Mutation,
    ...clientResolvers.Mutation,
    ...projectResolvers.Mutation,
    ...reportResolvers.Mutation,
    ...recommendationResolvers.Mutation,
    ...invoiceResolvers.Mutation,
    ...documentResolvers.Mutation,
    ...messageResolvers.Mutation,
    ...inviteResolvers.Mutation,
    ...serviceResolvers.Mutation,
    ...offerResolvers.Mutation,
  },

  User:           userResolvers.User,
  Consultancy:    consultancyResolvers.Consultancy,
  Client:         clientResolvers.Client,
  Project:        projectResolvers.Project,
  Report:         reportResolvers.Report,
  Recommendation: recommendationResolvers.Recommendation,
  Invoice:        invoiceResolvers.Invoice,
  Document:       documentResolvers.Document,
  Message:        messageResolvers.Message,
  Invite:         inviteResolvers.Invite,
  Service:        serviceResolvers.Service,
  Offer:          offerResolvers.Offer,
  OfferItem:      offerResolvers.OfferItem,
};

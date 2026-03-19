import Invite from '../../models/Invite.js';
import Consultancy from '../../models/Consultancy.js';
import Client from '../../models/Client.js';
import { clerk } from '../../plugins/auth.js';
import { requireRole } from '../requireRole.js';

export const inviteResolvers = {
  Query: {
    invites: async (_, __, context) => {
      requireRole(context, 'consultancy', 'admin');
      const filter = context.role === 'admin' ? {} : { consultancyId: context.consultancyId };
      return Invite.find(filter).lean().exec();
    },
  },

  Mutation: {
    createInvite: async (_, { input }, context) => {
      requireRole(context, 'consultancy', 'admin');

      const consultancyId = input.consultancyId ?? context.consultancyId ?? null;

      const clerkInvitation = await clerk.invitations.createInvitation({
        emailAddress: input.email,
        publicMetadata: {
          role:          input.role,
          consultancyId: consultancyId?.toString() ?? null,
          clientId:      input.clientId?.toString() ?? null,
        },
      });

      return Invite.create({
        consultancyId,
        clientId:          input.clientId ?? null,
        email:             input.email,
        role:              input.role,
        clerkInvitationId: clerkInvitation.id,
        invitedAt:         new Date(),
      });
    },

    revokeInvite: async (_, { id }, context) => {
      requireRole(context, 'consultancy', 'admin');
      const invite = await Invite.findById(id).lean().exec();
      await clerk.invitations.revokeInvitation(invite.clerkInvitationId);
      return Invite.findByIdAndUpdate(id, { status: 'revoked' }, { new: true }).lean().exec();
    },
  },

  Invite: {
    id:          (i) => i._id.toString(),
    consultancy: (i) => i.consultancyId ? Consultancy.findById(i.consultancyId).lean().exec() : null,
    client:      (i) => i.clientId ? Client.findById(i.clientId).lean().exec() : null,
  },
};

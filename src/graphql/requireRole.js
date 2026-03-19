import { GraphQLError } from 'graphql';

export function requireRole(context, ...allowedRoles) {
  if (!context.userId) {
    throw new GraphQLError('Unauthenticated', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  if (!allowedRoles.includes(context.role)) {
    throw new GraphQLError('Forbidden', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}

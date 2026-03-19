import User from '../models/User.js';
import { clerk } from '../plugins/auth.js';

export async function buildContext(request) {
  const { clerkId } = request.auth ?? {};
  if (!clerkId) return { userId: null, role: null, consultancyId: null, clientId: null };

  let user = await User.findOne({ clerkId }).lean().exec();

  // Auto-provision: valid Clerk token but no User doc yet (e.g. webhook missed,
  // or first sign-in during development). Fetch from Clerk and create the doc.
  if (!user) {
    const clerkUser = await clerk.users.getUser(clerkId);
    const role          = clerkUser.publicMetadata?.role          ?? 'consultancy';
    const consultancyId = clerkUser.publicMetadata?.consultancyId ?? null;
    const clientId      = clerkUser.publicMetadata?.clientId      ?? null;

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? '';
    const name  = `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim() || email;

    user = await User.create({
      clerkId,
      email,
      name,
      role,
      consultancyId,
      clientId,
    });

    user = user.toObject();
  }

  return {
    userId:        user._id,
    role:          user.role,
    consultancyId: user.consultancyId ?? null,
    clientId:      user.clientId      ?? null,
  };
}

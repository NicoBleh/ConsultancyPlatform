import User from '../models/User.js';

export async function buildContext(request) {
  const { clerkId } = request.auth ?? {};
  if (!clerkId) return { userId: null, role: null, consultancyId: null, clientId: null };

  const user = await User.findOne({ clerkId }).lean();
  if (!user) return { userId: null, role: null, consultancyId: null, clientId: null };

  return {
    userId:        user._id,
    role:          user.role,
    consultancyId: user.consultancyId ?? null,
    clientId:      user.clientId ?? null,
  };
}

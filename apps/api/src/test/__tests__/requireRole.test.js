import { describe, it, expect } from 'vitest';
import { requireRole } from '../../graphql/requireRole.js';

const authed = (role) => ({ userId: 'uid', role });

describe('requireRole', () => {
  it('throws UNAUTHENTICATED when userId is null', () => {
    expect(() => requireRole({ userId: null, role: null }, 'consultancy'))
      .toThrow(expect.objectContaining({ extensions: { code: 'UNAUTHENTICATED' } }));
  });

  it('throws FORBIDDEN when role is not in the allowed list', () => {
    expect(() => requireRole(authed('client'), 'consultancy', 'admin'))
      .toThrow(expect.objectContaining({ extensions: { code: 'FORBIDDEN' } }));
  });

  it('does not throw when role matches', () => {
    expect(() => requireRole(authed('consultancy'), 'consultancy', 'admin')).not.toThrow();
    expect(() => requireRole(authed('admin'),       'consultancy', 'admin')).not.toThrow();
  });

  it('does not throw for any of the allowed roles', () => {
    for (const role of ['client', 'consultancy', 'admin']) {
      expect(() => requireRole(authed(role), 'client', 'consultancy', 'admin')).not.toThrow();
    }
  });
});

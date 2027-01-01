export type AppRole = 'admin' | 'owner' | 'buyer' | null;

// Reads the current user's role: login response (stored in `user`) first, then the JWT claim.
export function getCurrentRole(): AppRole {
  if (typeof localStorage === 'undefined') return null;

  let role: unknown;

  try {
    role = JSON.parse(localStorage.getItem('user') ?? 'null')?.role;
  } catch {
    role = undefined;
  }

  if (!role) {
    try {
      const token = localStorage.getItem('token');
      const payload = JSON.parse(
        atob((token ?? '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
      );
      role =
        payload.role ??
        payload.roles ??
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    } catch {
      role = undefined;
    }
  }

  const roles = (Array.isArray(role) ? role : [role])
    .filter((r): r is string => typeof r === 'string')
    .map((r) => r.toLowerCase());

  if (roles.includes('admin')) return 'admin';
  if (roles.includes('owner')) return 'owner';
  if (roles.includes('buyer')) return 'buyer';
  return null;
}

export type UserRole = 'buyer' | 'owner' | 'admin' | 'other';

/** Reads the same standard role claims already used by the existing Buyer guard. */
export function getRoleFromToken(token: string | null): UserRole | null {
  if (!token) return null;

  try {
    const encodedPayload = token.split('.')[1];
    if (!encodedPayload) return null;

    const payload = JSON.parse(
      atob(encodedPayload.replace(/-/g, '+').replace(/_/g, '/')),
    );
    const role =
      payload.role ||
      payload.roles ||
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    const roles = Array.isArray(role)
      ? role
      : typeof role === 'string'
        ? [role]
        : [];
    const normalized = roles
      .filter((value): value is string => typeof value === 'string')
      .map((value) => value.toLowerCase());

    if (normalized.includes('buyer')) return 'buyer';
    if (normalized.includes('owner')) return 'owner';
    if (normalized.includes('admin')) return 'admin';
    return normalized.length ? 'other' : null;
  } catch {
    return null;
  }
}

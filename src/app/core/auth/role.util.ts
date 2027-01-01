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

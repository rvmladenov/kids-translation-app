import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// inject() must run before the first `await`, so both services are taken up front.

/** Pages that need a logged-in user. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return auth.isLoggedIn() || router.parseUrl('/login');
};

/** Login/register pages: skip them when already logged in. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return !auth.isLoggedIn() || router.parseUrl('/');
};

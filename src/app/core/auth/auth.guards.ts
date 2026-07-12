import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth.store';

export const AuthGuard: CanActivateFn = (_, state) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  return (
    store.IsAuthenticated() ||
    router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })
  );
};
export const GuestGuard: CanActivateFn = () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  return !store.IsAuthenticated() || router.createUrlTree(['/tasks']);
};

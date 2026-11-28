import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';

export const authGuard: CanActivateChildFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  return token ? true : router.createUrlTree(['/main']);
};
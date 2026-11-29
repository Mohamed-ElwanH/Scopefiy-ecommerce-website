import { CanMatchFn, CanActivateFn } from '@angular/router';
import { requireRole } from './require-role';

export const userGuard: CanMatchFn = () => requireRole('user');

//same rule as userGuard but as a CanActivateFn, for routes that must
//redirect to login when already compiled (canMatch would just skip them)
export const userActivateGuard: CanActivateFn = () => requireRole('user');

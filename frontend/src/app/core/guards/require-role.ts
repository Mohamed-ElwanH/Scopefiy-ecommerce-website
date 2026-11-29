import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

//shared role-check body used by userGuard / userActivateGuard / adminGuard;
//the only differences between them are the wrapper fn type and the role
export function requireRole(role: string): boolean {
  const _authService = inject(AuthService); //guards can't use constructor injection
  const _router = inject(Router);
  if (_authService.checkIfLoginWithRole() === role) {
    return true;
  }
  _router.navigate(['/login']);
  return false;
}

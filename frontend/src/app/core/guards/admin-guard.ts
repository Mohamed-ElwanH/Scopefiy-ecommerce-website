import { CanActivateFn } from '@angular/router';
import { requireRole } from './require-role';

export const adminGuard: CanActivateFn = () => requireRole('admin');

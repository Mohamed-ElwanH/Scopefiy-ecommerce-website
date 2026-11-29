import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const _router = inject(Router);
  const _authService = inject(AuthService);
  return next(req).pipe(
    catchError((error) => {
      const onLogin = req.url.includes('/login');
      if (error.status === 401 && !onLogin) {
        //missing/invalid/expired token: back to login
        //(never on the login call itself - the component shows the error)
        _router.navigate(['/login']);
      } else if (error.status === 403) {
        //redirect only when there is no valid token (stale role denial);
        //otherwise (e.g. a blocked account) let the component show the error
        const hasValidToken = _authService.checkIfLoginWithRole() !== '';
        if (!onLogin && !hasValidToken) {
          _router.navigate(['/login']);
        }
      }
      //other errors (400/404/409/413) are rethrown so the calling
      //component can show them inline
      return throwError(() => error);
    }),
  );
};

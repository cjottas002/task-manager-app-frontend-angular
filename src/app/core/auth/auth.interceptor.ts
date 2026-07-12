import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api-config';
import { AuthStore } from './auth.store';

const Retried = new HttpContextToken<boolean>(() => false);

export const AuthInterceptor: HttpInterceptorFn = (request, next) => {
  const store = inject(AuthStore);
  const api = inject(API_CONFIG);
  const isApi = request.url.startsWith(api.BaseUrl);
  const isAuthOperation = /\/auth\/(login|refresh|logout)$/.test(request.url);
  const token = store.Tokens()?.AccessToken;
  const authenticated =
    isApi && !isAuthOperation && token
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(authenticated).pipe(
    catchError((error) => {
      if (
        !(error instanceof HttpErrorResponse) ||
        error.status !== 401 ||
        isAuthOperation ||
        request.context.get(Retried)
      ) {
        return throwError(() => error);
      }
      return store.Refresh().pipe(
        switchMap((newToken) =>
          next(
            request.clone({
              context: request.context.set(Retried, true),
              setHeaders: { Authorization: `Bearer ${newToken}` },
            }),
          ),
        ),
      );
    }),
  );
};

import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  Observable,
  catchError,
  finalize,
  map,
  of,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { AuthApi } from '../../features/authentication/data-access/auth.api';
import { LoginRequestDto } from '../../features/authentication/data-access/auth.dto';
import { MapCurrentUser, MapTokens } from '../../features/authentication/domain/auth.mapper';
import { AuthTokens, CurrentUser } from '../../features/authentication/domain/auth.model';
import { MapHttpError, AppError } from '../http/api-problem';
import { TOKEN_STORAGE } from './token-storage';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly Api = inject(AuthApi);
  private readonly Storage = inject(TOKEN_STORAGE);
  private readonly Router = inject(Router);
  private readonly TokensState = signal<AuthTokens | null>(this.Storage.Read());
  private readonly UserState = signal<CurrentUser | null>(null);
  private readonly LoadingState = signal(false);
  private readonly ErrorState = signal<AppError | null>(null);
  private RefreshRequest: Observable<string> | null = null;

  readonly Tokens = this.TokensState.asReadonly();
  readonly User = this.UserState.asReadonly();
  readonly IsLoading = this.LoadingState.asReadonly();
  readonly Error = this.ErrorState.asReadonly();
  readonly IsAuthenticated = computed(() => Boolean(this.TokensState()?.AccessToken));

  Login(request: LoginRequestDto): Observable<CurrentUser> {
    this.LoadingState.set(true);
    this.ErrorState.set(null);
    return this.Api.Login(request).pipe(
      map(MapTokens),
      tap((tokens) => this.SaveTokens(tokens)),
      switchMap((tokens) => this.Api.Me(tokens.AccessToken)),
      map(MapCurrentUser),
      tap((user) => this.UserState.set(user)),
      catchError((error) => {
        const mapped = MapHttpError(error);
        this.ErrorState.set(mapped);
        return throwError(() => mapped);
      }),
      finalize(() => this.LoadingState.set(false)),
    );
  }

  RestoreUser(): Observable<CurrentUser | null> {
    const token = this.TokensState()?.AccessToken;
    if (!token) return of(null);
    return this.Api.Me(token).pipe(
      map(MapCurrentUser),
      tap((user) => this.UserState.set(user)),
      catchError(() => of(null)),
    );
  }

  Refresh(): Observable<string> {
    if (this.RefreshRequest) return this.RefreshRequest;
    const refreshToken = this.TokensState()?.RefreshToken;
    if (!refreshToken) return throwError(() => new Error('No hay refresh token'));
    this.RefreshRequest = this.Api.Refresh({ refreshToken }).pipe(
      map(MapTokens),
      tap((tokens) => this.SaveTokens(tokens)),
      map((tokens) => tokens.AccessToken),
      catchError((error) => {
        this.ClearSession();
        void this.Router.navigate(['/login']);
        return throwError(() => error);
      }),
      finalize(() => {
        this.RefreshRequest = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.RefreshRequest;
  }

  Logout(): Observable<void> {
    const refreshToken = this.TokensState()?.RefreshToken;
    const request = refreshToken ? this.Api.Logout({ refreshToken }) : of(undefined);
    return request.pipe(
      finalize(() => {
        this.ClearSession();
        void this.Router.navigate(['/login']);
      }),
    );
  }

  ClearError(): void {
    this.ErrorState.set(null);
  }
  private SaveTokens(tokens: AuthTokens): void {
    this.Storage.Write(tokens);
    this.TokensState.set(tokens);
  }
  private ClearSession(): void {
    this.Storage.Clear();
    this.TokensState.set(null);
    this.UserState.set(null);
  }
}

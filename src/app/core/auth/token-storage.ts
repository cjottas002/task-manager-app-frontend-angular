import { Injectable, InjectionToken, inject } from '@angular/core';
import { AuthTokens } from '../../features/authentication/domain/auth.model';

export abstract class TokenStorage {
  abstract Read(): AuthTokens | null;
  abstract Write(tokens: AuthTokens): void;
  abstract Clear(): void;
}
@Injectable({ providedIn: 'root' })
export class SessionTokenStorage implements TokenStorage {
  private readonly StorageKey = 'task-manager.session';
  Read(): AuthTokens | null {
    const raw = sessionStorage.getItem(this.StorageKey);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw) as Record<string, unknown>;
      if (typeof value['AccessToken'] !== 'string' || typeof value['RefreshToken'] !== 'string')
        return null;
      return {
        AccessToken: value['AccessToken'],
        RefreshToken: value['RefreshToken'],
        TokenType: String(value['TokenType'] ?? 'Bearer'),
        ExpiresIn: Number(value['ExpiresIn'] ?? 0),
        AccessTokenExpiresAt: new Date(String(value['AccessTokenExpiresAt'])),
        RefreshTokenExpiresAt: new Date(String(value['RefreshTokenExpiresAt'])),
      };
    } catch {
      this.Clear();
      return null;
    }
  }
  Write(tokens: AuthTokens): void {
    sessionStorage.setItem(this.StorageKey, JSON.stringify(tokens));
  }
  Clear(): void {
    sessionStorage.removeItem(this.StorageKey);
  }
}
export const TOKEN_STORAGE = new InjectionToken<TokenStorage>('TOKEN_STORAGE', {
  providedIn: 'root',
  factory: () => inject(SessionTokenStorage),
});

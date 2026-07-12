import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { AuthApi } from '../../features/authentication/data-access/auth.api';
import { TokenResponseDto } from '../../features/authentication/data-access/auth.dto';
import { TOKEN_STORAGE, TokenStorage } from './token-storage';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  it('should share a single concurrent refresh request', () => {
    // Arrange
    const response = new Subject<TokenResponseDto>();
    const storage: TokenStorage = {
      Read: () => ({
        AccessToken: 'old',
        RefreshToken: 'refresh',
        TokenType: 'Bearer',
        ExpiresIn: 900,
        AccessTokenExpiresAt: new Date(),
        RefreshTokenExpiresAt: new Date(),
      }),
      Write: jasmine.createSpy('Write'),
      Clear: jasmine.createSpy('Clear'),
    };
    const api = {
      Refresh: jasmine.createSpy('Refresh').and.returnValue(response),
      Me: jasmine.createSpy('Me').and.returnValue(of(null)),
    };
    TestBed.configureTestingModule({
      providers: [
        AuthStore,
        { provide: TOKEN_STORAGE, useValue: storage },
        { provide: AuthApi, useValue: api },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
      ],
    });
    const store = TestBed.inject(AuthStore);

    // Act
    const first = store.Refresh();
    const second = store.Refresh();
    first.subscribe();
    second.subscribe();
    response.next({
      accessToken: 'new',
      refreshToken: 'rotated',
      tokenType: 'Bearer',
      expiresIn: 900,
      accessTokenExpiresAt: '2026-07-11T09:00:00Z',
      refreshTokenExpiresAt: '2026-07-18T09:00:00Z',
    });
    response.complete();

    // Assert
    expect(first).toBe(second);
    expect(api.Refresh).toHaveBeenCalledTimes(1);
    expect(storage.Write).toHaveBeenCalledTimes(1);
    expect(store.Tokens()?.AccessToken).toBe('new');
  });
});

import { MapCurrentUser, MapTokens } from './auth.mapper';

describe('AuthMapper', () => {
  it('should convert token dates and user properties', () => {
    // Arrange
    const tokenDto = {
      accessToken: 'access',
      refreshToken: 'refresh',
      tokenType: 'Bearer',
      expiresIn: 900,
      accessTokenExpiresAt: '2026-07-11T08:15:00Z',
      refreshTokenExpiresAt: '2026-07-18T08:00:00Z',
    };

    // Act
    const tokens = MapTokens(tokenDto);
    const user = MapCurrentUser({ id: '1', username: 'demo', role: 'USER' });

    // Assert
    expect(tokens.AccessTokenExpiresAt).toEqual(new Date(tokenDto.accessTokenExpiresAt));
    expect(user.Username).toBe('demo');
  });
});

import { CurrentUserResponseDto, TokenResponseDto } from '../data-access/auth.dto';
import { AuthTokens, CurrentUser } from './auth.model';

export function MapTokens(dto: TokenResponseDto): AuthTokens {
  return {
    AccessToken: dto.accessToken,
    RefreshToken: dto.refreshToken,
    TokenType: dto.tokenType,
    ExpiresIn: dto.expiresIn,
    AccessTokenExpiresAt: new Date(dto.accessTokenExpiresAt),
    RefreshTokenExpiresAt: new Date(dto.refreshTokenExpiresAt),
  };
}
export function MapCurrentUser(dto: CurrentUserResponseDto): CurrentUser {
  return { Id: dto.id, Username: dto.username, Role: dto.role };
}

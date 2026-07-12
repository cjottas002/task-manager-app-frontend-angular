export interface AuthTokens {
  readonly AccessToken: string;
  readonly RefreshToken: string;
  readonly TokenType: string;
  readonly ExpiresIn: number;
  readonly AccessTokenExpiresAt: Date;
  readonly RefreshTokenExpiresAt: Date;
}
export interface CurrentUser {
  readonly Id: string;
  readonly Username: string;
  readonly Role: string;
}

export interface LoginRequestDto {
  readonly username: string;
  readonly password: string;
}
export interface RefreshTokenRequestDto {
  readonly refreshToken: string;
}
export interface LogoutRequestDto {
  readonly refreshToken: string;
}
export interface TokenResponseDto {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly tokenType: string;
  readonly expiresIn: number;
  readonly accessTokenExpiresAt: string;
  readonly refreshTokenExpiresAt: string;
}
export interface CurrentUserResponseDto {
  readonly id: string;
  readonly username: string;
  readonly role: string;
}

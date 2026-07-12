import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api-config';
import {
  CurrentUserResponseDto,
  LoginRequestDto,
  LogoutRequestDto,
  RefreshTokenRequestDto,
  TokenResponseDto,
} from './auth.dto';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly Config = inject(API_CONFIG);
  private readonly Http = new HttpClient(inject(HttpBackend));
  private readonly BaseUrl = `${this.Config.BaseUrl}/auth`;
  Login(request: LoginRequestDto): Observable<TokenResponseDto> {
    return this.Http.post<TokenResponseDto>(`${this.BaseUrl}/login`, request);
  }
  Refresh(request: RefreshTokenRequestDto): Observable<TokenResponseDto> {
    return this.Http.post<TokenResponseDto>(`${this.BaseUrl}/refresh`, request);
  }
  Logout(request: LogoutRequestDto): Observable<void> {
    return this.Http.post<void>(`${this.BaseUrl}/logout`, request);
  }
  Me(accessToken: string): Observable<CurrentUserResponseDto> {
    return this.Http.get<CurrentUserResponseDto>(`${this.BaseUrl}/me`, {
      headers: new HttpHeaders({ Authorization: `Bearer ${accessToken}` }),
    });
  }
}

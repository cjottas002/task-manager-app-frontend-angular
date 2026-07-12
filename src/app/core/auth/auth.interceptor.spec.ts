import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { API_CONFIG } from '../config/api-config';
import { AuthInterceptor } from './auth.interceptor';
import { AuthStore } from './auth.store';

describe('AuthInterceptor integration', () => {
  it('should add Bearer and retry a 401 once with the refreshed token', () => {
    // Arrange
    const store = {
      Tokens: () => ({ AccessToken: 'old-token' }),
      Refresh: jasmine.createSpy('Refresh').and.returnValue(of('new-token')),
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([AuthInterceptor])),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: { BaseUrl: '/api/v1' } },
        { provide: AuthStore, useValue: store },
      ],
    });
    const client = TestBed.inject(HttpClient);
    const http = TestBed.inject(HttpTestingController);

    // Act
    client.get('/api/v1/tasks').subscribe();
    const first = http.expectOne('/api/v1/tasks');
    first.flush({}, { status: 401, statusText: 'Unauthorized' });
    const retried = http.expectOne('/api/v1/tasks');
    retried.flush({ items: [] });

    // Assert
    expect(first.request.headers.get('Authorization')).toBe('Bearer old-token');
    expect(retried.request.headers.get('Authorization')).toBe('Bearer new-token');
    expect(store.Refresh).toHaveBeenCalledTimes(1);
    http.verify();
  });
});

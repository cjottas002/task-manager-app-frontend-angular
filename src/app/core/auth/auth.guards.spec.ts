import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { AuthGuard, GuestGuard } from './auth.guards';
import { AuthStore } from './auth.store';

describe('AuthGuards', () => {
  const RouterStub = {
    createUrlTree: jasmine.createSpy('createUrlTree').and.returnValue({} as UrlTree),
  };
  function Configure(authenticated: boolean): void {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthStore, useValue: { IsAuthenticated: () => authenticated } },
        { provide: Router, useValue: RouterStub },
      ],
    });
  }
  it('should redirect unauthenticated users to login', () => {
    // Arrange
    Configure(false);

    // Act
    const result = TestBed.runInInjectionContext(() =>
      AuthGuard({} as never, { url: '/tasks' } as never),
    );

    // Assert
    expect(result).toEqual({} as UrlTree);
    expect(RouterStub.createUrlTree).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/tasks' },
    });
  });
  it('should redirect authenticated users away from login', () => {
    // Arrange
    Configure(true);

    // Act
    TestBed.runInInjectionContext(() => GuestGuard({} as never, {} as never));

    // Assert
    expect(RouterStub.createUrlTree).toHaveBeenCalledWith(['/tasks']);
  });
});

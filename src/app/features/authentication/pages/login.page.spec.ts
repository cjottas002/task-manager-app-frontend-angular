import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth.store';
import { LoginPage } from './login.page';

describe('LoginPage form', () => {
  it('should show required validation messages after submission', async () => {
    // Arrange
    const store = {
      Error: signal(null),
      IsLoading: signal(false),
      ClearError: jasmine.createSpy('ClearError'),
      Login: jasmine.createSpy('Login'),
    };
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), { provide: AuthStore, useValue: store }],
    }).compileComponents();
    const fixture = TestBed.createComponent(LoginPage);

    // Act
    fixture.componentInstance.Submit();
    fixture.detectChanges();

    // Assert
    expect(fixture.componentInstance.Form.invalid).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Introduce tu usuario.');
    expect(store.Login).not.toHaveBeenCalled();
  });
});

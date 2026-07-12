import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  it('should render the router outlet', async () => {
    // Arrange
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();

    // Act
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    // Assert
    expect(fixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../../../core/config/api-config';
import { TasksApi } from './tasks.api';

describe('TasksApi integration', () => {
  let Api: TasksApi;
  let Http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: { BaseUrl: '/api/v1' } },
      ],
    });
    Api = TestBed.inject(TasksApi);
    Http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => Http.verify());
  it('should send pagination and status filters', () => {
    // Arrange
    const response = { items: [], page: 1, size: 20, totalElements: 0, totalPages: 0 };

    // Act
    Api.FindAll(1, 20, 'PENDING').subscribe((result) => expect(result).toEqual(response));
    const request = Http.expectOne((item) => item.url === '/api/v1/tasks');
    request.flush(response);

    // Assert
    expect(request.request.params.get('status')).toBe('PENDING');
    expect(request.request.params.get('page')).toBe('1');
  });
  it('should quote the task version in If-Match', () => {
    // Arrange
    const task = {
      id: '1',
      title: 'T',
      description: '',
      status: 'PENDING' as const,
      createdAt: '2026-07-11T08:00:00Z',
      version: 4,
    };

    // Act
    Api.UpdateStatus('1', 4, { status: 'COMPLETED' }).subscribe();
    const request = Http.expectOne('/api/v1/tasks/1/status');
    request.flush(task);

    // Assert
    expect(request.request.headers.get('If-Match')).toBe('"4"');
    expect(request.request.method).toBe('PATCH');
  });
});

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TasksApi } from './tasks.api';
import { TasksStore } from './tasks.store';

describe('TasksStore', () => {
  it('should load and expose mapped tasks through signals', () => {
    // Arrange
    const api = {
      FindAll: jasmine.createSpy('FindAll').and.returnValue(
        of({
          items: [
            {
              id: '1',
              title: 'Planificar',
              description: '',
              status: 'PENDING',
              createdAt: '2026-07-11T08:00:00Z',
              version: 0,
            },
          ],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
        }),
      ),
    };
    TestBed.configureTestingModule({
      providers: [TasksStore, { provide: TasksApi, useValue: api }],
    });
    const store = TestBed.inject(TasksStore);

    // Act
    store.Load(0, 20, 'PENDING');

    // Assert
    expect(store.Tasks().length).toBe(1);
    expect(store.Tasks()[0].Title).toBe('Planificar');
    expect(store.IsLoading()).toBeFalse();
  });
});

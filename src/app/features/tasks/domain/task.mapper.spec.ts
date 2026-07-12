import { MapCreateRequest, MapTask, MapTaskPage } from './task.mapper';

describe('TaskMapper', () => {
  const Dto = {
    id: 'task-1',
    title: 'Revisar informe',
    description: 'Notas',
    status: 'PENDING' as const,
    createdAt: '2026-07-11T08:00:00Z',
    version: 2,
  };
  it('should map an HTTP task to the domain model', () => {
    // Arrange
    const dto = Dto;

    // Act
    const result = MapTask(dto);

    // Assert
    expect(result.Id).toBe('task-1');
    expect(result.CreatedAt).toEqual(new Date(dto.createdAt));
    expect(result.Version).toBe(2);
  });
  it('should map pagination without exposing DTOs', () => {
    // Arrange
    const dto = { items: [Dto], page: 1, size: 20, totalElements: 21, totalPages: 2 };

    // Act
    const result = MapTaskPage(dto);

    // Assert
    expect(result.Items[0].Title).toBe('Revisar informe');
    expect(result.Page).toBe(1);
    expect(result.TotalPages).toBe(2);
  });
  it('should trim create requests', () => {
    // Arrange
    const draft = { Title: '  Una tarea  ', Description: '  Contexto  ' };

    // Act
    const result = MapCreateRequest(draft);

    // Assert
    expect(result).toEqual({ title: 'Una tarea', description: 'Contexto' });
  });
});

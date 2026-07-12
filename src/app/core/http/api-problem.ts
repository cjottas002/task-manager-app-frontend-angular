import { HttpErrorResponse } from '@angular/common/http';

export interface ApiFieldErrorDto {
  readonly field?: string;
  readonly message?: string;
}
export interface ApiProblemDto {
  readonly type?: string;
  readonly title?: string;
  readonly status?: number;
  readonly detail?: string;
  readonly instance?: string;
  readonly errors?: readonly ApiFieldErrorDto[];
}
export interface AppError {
  readonly Status: number;
  readonly Title: string;
  readonly Detail: string;
  readonly FieldErrors: Readonly<Record<string, string>>;
  readonly CanReload: boolean;
}

const StatusMessages: Readonly<Record<number, string>> = {
  400: 'Revisa los datos introducidos.',
  401: 'Tu sesión ha caducado. Vuelve a identificarte.',
  404: 'La tarea ya no existe o no está disponible.',
  409: 'La tarea ha cambiado desde que la abriste.',
  415: 'El formato enviado no está soportado.',
};

export function MapHttpError(error: unknown): AppError {
  if (!(error instanceof HttpErrorResponse)) return NetworkError();
  const problem = IsProblem(error.error) ? error.error : undefined;
  const fields = Object.fromEntries(
    (problem?.errors ?? [])
      .filter((item) => Boolean(item.field && item.message))
      .map((item) => [item.field as string, item.message as string]),
  );
  return {
    Status: error.status,
    Title:
      problem?.title ??
      (error.status === 0 ? 'Sin conexión con el servidor' : 'No se pudo completar la acción'),
    Detail:
      problem?.detail ??
      StatusMessages[error.status] ??
      'Ha ocurrido un error inesperado. Inténtalo de nuevo.',
    FieldErrors: fields,
    CanReload: error.status === 409,
  };
}
function IsProblem(value: unknown): value is ApiProblemDto {
  return typeof value === 'object' && value !== null;
}
function NetworkError(): AppError {
  return {
    Status: 0,
    Title: 'Sin conexión con el servidor',
    Detail: 'Comprueba que la API está disponible y vuelve a intentarlo.',
    FieldErrors: {},
    CanReload: false,
  };
}

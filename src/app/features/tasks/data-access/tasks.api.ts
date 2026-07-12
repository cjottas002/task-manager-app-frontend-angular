import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api-config';
import {
  CreateTaskRequestDto,
  TaskPageResponseDto,
  TaskResponseDto,
  TaskStatusDto,
  UpdateTaskRequestDto,
  UpdateTaskStatusRequestDto,
} from './task.dto';

@Injectable({ providedIn: 'root' })
export class TasksApi {
  private readonly Http = inject(HttpClient);
  private readonly Config = inject(API_CONFIG);
  private readonly BaseUrl = `${this.Config.BaseUrl}/tasks`;
  FindAll(page: number, size: number, status?: TaskStatusDto): Observable<TaskPageResponseDto> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    return this.Http.get<TaskPageResponseDto>(this.BaseUrl, { params });
  }
  FindById(id: string): Observable<HttpResponse<TaskResponseDto>> {
    return this.Http.get<TaskResponseDto>(`${this.BaseUrl}/${id}`, { observe: 'response' });
  }
  Create(request: CreateTaskRequestDto): Observable<HttpResponse<TaskResponseDto>> {
    return this.Http.post<TaskResponseDto>(this.BaseUrl, request, { observe: 'response' });
  }
  Update(id: string, version: number, request: UpdateTaskRequestDto): Observable<TaskResponseDto> {
    return this.Http.put<TaskResponseDto>(`${this.BaseUrl}/${id}`, request, {
      headers: { 'If-Match': `"${version}"` },
    });
  }
  UpdateStatus(
    id: string,
    version: number,
    request: UpdateTaskStatusRequestDto,
  ): Observable<TaskResponseDto> {
    return this.Http.patch<TaskResponseDto>(`${this.BaseUrl}/${id}/status`, request, {
      headers: { 'If-Match': `"${version}"` },
    });
  }
  Delete(id: string, version: number): Observable<void> {
    return this.Http.delete<void>(`${this.BaseUrl}/${id}`, {
      headers: { 'If-Match': `"${version}"` },
    });
  }
}

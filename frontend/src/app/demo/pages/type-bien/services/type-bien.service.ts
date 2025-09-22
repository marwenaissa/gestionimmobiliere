import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TypeBien, PaginatedTypeBien } from '../models/type-bien.model';

@Injectable({
  providedIn: 'root'
})
export class TypeBienService {
  private apiUrl = 'http://127.0.0.1:8000/api/types';

  constructor(private http: HttpClient) {}

  getTypes(page: number = 1, pageSize: number = 10): Observable<PaginatedTypeBien> {
    return this.http.get<PaginatedTypeBien>(`${this.apiUrl}?page=${page}&pageSize=${pageSize}`);
  }

    create(type: TypeBien): Observable<TypeBien> {
    return this.http.post<TypeBien>(`${this.apiUrl}/add`, type);
    }

  update(id: number, type: TypeBien): Observable<TypeBien> {
    return this.http.put<TypeBien>(`${this.apiUrl}/${id}`, type);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

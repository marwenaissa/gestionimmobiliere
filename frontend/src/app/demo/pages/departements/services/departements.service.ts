import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Departement, PaginatedDepartements } from '../models/departement.model';

@Injectable({
  providedIn: 'root'
})
export class DepartementsService {
  private apiUrl = 'http://127.0.0.1:8000/api/departements';

  constructor(private http: HttpClient) {}

  getDepartements(page: number = 1, pageSize: number = 10): Observable<PaginatedDepartements> {
    return this.http.get<PaginatedDepartements>(`${this.apiUrl}?page=${page}&pageSize=${pageSize}`);
  }

  create(payload: any): Observable<Departement> {
    return this.http.post<Departement>(this.apiUrl, payload);
  }

  update(id: number, payload: any): Observable<Departement> {
    return this.http.put<Departement>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

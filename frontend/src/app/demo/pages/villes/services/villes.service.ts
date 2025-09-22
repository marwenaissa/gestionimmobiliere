import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ville, PaginatedVilles } from '../models/ville.model';

@Injectable({
  providedIn: 'root'
})
export class VillesService {
  private apiUrl = 'http://127.0.0.1:8000/api/villes';

  constructor(private http: HttpClient) {}

  // Pagination
  getVilles(page: number = 1, pageSize: number = 10): Observable<PaginatedVilles> {
    return this.http.get<PaginatedVilles>(`${this.apiUrl}?page=${page}&pageSize=${pageSize}`);
  }

  create(ville: Ville): Observable<Ville> {
    return this.http.post<Ville>(this.apiUrl, ville);
  }

  update(id: number, ville: Ville): Observable<Ville> {
    return this.http.put<Ville>(`${this.apiUrl}/${id}`, ville);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}


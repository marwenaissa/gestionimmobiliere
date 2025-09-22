// src/app/demo/pages/services/historique-visites.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Visite {
  id: number;
  bienId: number;
  visiteurId: number | null;
  dateProgrammee: string;
  dateReelle: string | null;
  statut: string;
  commentaire: string | null;
  visiteur?: any;
  bien?: any;
}

export interface PaginatedVisites {
  data: Visite[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}


@Injectable({
  providedIn: 'root'
})
export class HistoriqueVisitesService {
  private apiUrl = 'http://127.0.0.1:8000/api/visites/all';

  constructor(private http: HttpClient) {}

  getVisites(page: number = 1, pageSize: number = 10): Observable<PaginatedVisites> {
    return this.http.get<PaginatedVisites>(`${this.apiUrl}?page=${page}&pageSize=${pageSize}`);
  }

}

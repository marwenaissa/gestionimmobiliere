import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BienImmobilier, ApiResponse } from '../models/bien-immobilier.model';

@Injectable({
  providedIn: 'root'
})
export class BienImmobilierService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getAll(page: number = 1, pageSize: number = 10): Observable<ApiResponse<BienImmobilier[]>> {
    return this.http.get<ApiResponse<BienImmobilier[]>>(`${this.apiUrl}/biens/paginated`, {
      params: {
        page: page.toString(),
        pageSize: pageSize.toString()
      }
    });
  }


  getAllList(): Observable<BienImmobilier[]> {
    return this.http.get<BienImmobilier[]>(`${this.apiUrl}/biens`);
  }

  create(payload: any): Observable<BienImmobilier> {
    return this.http.post<BienImmobilier>(`${this.apiUrl}/biens`, payload);
  }

  update(id: number, payload: any): Observable<BienImmobilier> {
    return this.http.put<BienImmobilier>(`${this.apiUrl}/biens/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/biens/${id}`);
  }

  getProprietaires(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/proprietaires`);
  }

  getTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/types`);
  }

  getDepartements(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/departements`);
  }

  // Création avec fichier (multipart/form-data)
  createWithFile(formData: FormData): Observable<BienImmobilier> {
    return this.http.post<BienImmobilier>(`${this.apiUrl}/biens`, formData);
  }

  // Mise à jour avec fichier (POST au lieu de PUT selon ton API)
  updateWithFile(id: number, formData: FormData): Observable<BienImmobilier> {
    return this.http.post<BienImmobilier>(`${this.apiUrl}/biens/${id}`, formData);
  }
}

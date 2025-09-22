// src/app/demo/pages/villes/models/ville.model.ts
export interface Ville {
  id: number;
  nom: string;
}

export interface PaginatedVilles {
  data: Ville[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
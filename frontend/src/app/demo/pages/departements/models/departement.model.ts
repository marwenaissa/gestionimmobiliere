export interface Departement {
  id: number;
  nom: string;
  ville?: { id: number; nom: string };
}

export interface PaginatedDepartements {
  data: Departement[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

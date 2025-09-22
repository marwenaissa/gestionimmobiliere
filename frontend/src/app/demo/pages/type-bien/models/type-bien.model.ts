export interface TypeBien {
  id: number;
  libelle: string;
}

export interface PaginatedTypeBien {
  data: TypeBien[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

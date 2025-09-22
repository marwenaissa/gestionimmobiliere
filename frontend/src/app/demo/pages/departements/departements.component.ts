import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { DepartementsService } from './services/departements.service';
import { VillesService } from '../villes/services/villes.service';
import { Departement, PaginatedDepartements } from './models/departement.model';
import { Ville, PaginatedVilles } from '../villes/models/ville.model';

@Component({
  selector: 'app-departements',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [DepartementsService, VillesService],
  templateUrl: './departements.component.html',
  styleUrls: ['./departements.component.scss']
})
export class DepartementsComponent implements OnInit {
  departements: Departement[] = [];
  villes: Ville[] = [];
  
  showModal = false;
  editing = false;
  departementForm: Departement = { id: 0, nom: '', ville: undefined };

  showDeleteModal = false;
  departementToDelete: Departement | null = null;

  // Pagination
  page = 1;
  pageSize = 10;
  totalPages = 1;
  total = 0;

  constructor(
    private departementsService: DepartementsService,
    private villesService: VillesService
  ) {}

  ngOnInit(): void {
    this.loadDepartements();
    this.loadVilles();
  }

  loadDepartements() {
    this.departementsService.getDepartements(this.page, this.pageSize).subscribe({
      next: (res: PaginatedDepartements) => {
        this.departements = res.data;
        this.page = res.page;
        this.pageSize = res.pageSize;
        this.total = res.total;
        this.totalPages = res.totalPages;
      },
      error: err => console.error('Erreur API:', err)
    });
  }

  loadVilles() {
    this.villesService.getVilles(1, 1000).subscribe((res: PaginatedVilles) => {
      this.villes = res.data;
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadDepartements();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadDepartements();
    }
  }

  openCreateModal() {
    this.editing = false;
    this.departementForm = { id: 0, nom: '', ville: undefined };
    this.showModal = true;
  }

  openEditModal(dep: Departement) {
    this.editing = true;
    this.departementForm = { ...dep };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  openDeleteModal(dep: Departement) {
    this.departementToDelete = dep;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.departementToDelete = null;
  }

  confirmDelete() {
    if (this.departementToDelete) {
      this.departementsService.delete(this.departementToDelete.id).subscribe({
        next: () => {
          this.loadDepartements();
          this.closeDeleteModal();
        },
        error: err => console.error('Erreur suppression:', err)
      });
    }
  }

  saveDepartement(event?: Event) {
    if (event) event.preventDefault();

    const payload = {
      nom: this.departementForm.nom,
      ville_id: this.departementForm.ville?.id
    };

    if (this.editing) {
      this.departementsService.update(this.departementForm.id, payload).subscribe({
        next: updated => {
          const index = this.departements.findIndex(d => d.id === updated.id);
          if (index !== -1) this.departements[index] = updated;
          this.closeModal();
        },
        error: err => console.error('Erreur modification:', err)
      });
    } else {
      this.departementsService.create(payload).subscribe({
        next: () => {
          this.loadDepartements(); // 🔹 recharge avec pagination à jour
          this.closeModal();
        },
        error: err => console.error('Erreur ajout:', err)
      });
    }
  }
}

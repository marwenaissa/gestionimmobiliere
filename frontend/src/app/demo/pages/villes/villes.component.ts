import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { VillesService } from './services/villes.service';
import { Ville, PaginatedVilles } from './models/ville.model';

@Component({
  selector: 'app-villes',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './villes.component.html',
  styleUrls: ['./villes.component.scss'],
  providers: [VillesService]
})
export class VillesComponent implements OnInit {
  villes: Ville[] = [];

  page = 1;
  pageSize = 10;
  totalPages = 1;
  total = 0;

  showModal = false;
  editing = false;
  villeForm: Ville = { id: 0, nom: '' };

  showDeleteModal = false;
  villeToDelete: Ville | null = null;

  constructor(private villesService: VillesService) {}

  ngOnInit(): void {
    this.loadVilles();
  }

  loadVilles() {
    this.villesService.getVilles(this.page, this.pageSize).subscribe(res => {
      this.villes = res.data;
      this.page = res.page;
      this.pageSize = res.pageSize;
      this.total = res.total;
      this.totalPages = res.totalPages;
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadVilles();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadVilles();
    }
  }

  openCreateModal() {
    this.editing = false;
    this.villeForm = { id: 0, nom: '' };
    this.showModal = true;
  }

  openEditModal(ville: Ville) {
    this.editing = true;
    this.villeForm = { ...ville };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  openDeleteModal(ville: Ville) {
    this.villeToDelete = ville;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.villeToDelete = null;
  }

  confirmDelete() {
    if (this.villeToDelete) {
      this.villesService.delete(this.villeToDelete.id).subscribe({
        next: () => {
          this.loadVilles();
          this.closeDeleteModal();
        },
        error: err => console.error('Erreur suppression:', err)
      });
    }
  }

  saveVille(event?: Event) {
    if (event) event.preventDefault();

    if (this.editing) {
      this.villesService.update(this.villeForm.id, this.villeForm).subscribe({
        next: updatedVille => {
          const index = this.villes.findIndex(v => v.id === updatedVille.id);
          if (index !== -1) this.villes[index] = updatedVille;
          this.closeModal();
        },
        error: err => console.error('Erreur modification:', err)
      });
    } else {
      this.villesService.create(this.villeForm).subscribe({
        next: newVille => {
          this.loadVilles(); // ⚡️ pour que la pagination soit à jour
          this.closeModal();
        },
        error: err => console.error('Erreur ajout:', err)
      });
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TypeBienService } from './services/type-bien.service';
import { TypeBien, PaginatedTypeBien } from './models/type-bien.model';

@Component({
  selector: 'app-type-bien',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './type-bien.component.html',
  styleUrls: ['./type-bien.component.scss'],
  providers: [TypeBienService]
})
export class TypeBienComponent implements OnInit {
  types: TypeBien[] = [];

  page = 1;
  pageSize = 10;
  totalPages = 1;
  total = 0;

  showModal = false;
  editing = false;
  typeForm: TypeBien = { id: 0, libelle: '' };

  showDeleteModal = false;
  typeToDelete: TypeBien | null = null;

  constructor(private typeService: TypeBienService) {}

  ngOnInit(): void {
    this.loadTypes();
  }

  loadTypes() {
    this.typeService.getTypes(this.page, this.pageSize).subscribe(res => {
      this.types = res.data;
      this.page = res.page;
      this.pageSize = res.pageSize;
      this.total = res.total;
      this.totalPages = res.totalPages;
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadTypes();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadTypes();
    }
  }

  openCreateModal() {
    this.editing = false;
    this.typeForm = { id: 0, libelle: '' };
    this.showModal = true;
  }

  openEditModal(type: TypeBien) {
    this.editing = true;
    this.typeForm = { ...type };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  openDeleteModal(type: TypeBien) {
    this.typeToDelete = type;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.typeToDelete = null;
  }

  confirmDelete() {
    if (this.typeToDelete) {
      this.typeService.delete(this.typeToDelete.id).subscribe({
        next: () => {
          this.loadTypes();
          this.closeDeleteModal();
        },
        error: err => console.error('Erreur suppression:', err)
      });
    }
  }

  saveType(event?: Event) {
    if (event) event.preventDefault();

    if (this.editing) {
      this.typeService.update(this.typeForm.id, this.typeForm).subscribe({
        next: updated => {
          const index = this.types.findIndex(t => t.id === updated.id);
          if (index !== -1) this.types[index] = updated;
          this.closeModal();
        },
        error: err => console.error('Erreur modification:', err)
      });
    } else {
      this.typeService.create(this.typeForm).subscribe({
        next: newType => {
          this.loadTypes(); // pour que la pagination soit à jour
          this.closeModal();
        },
        error: err => console.error('Erreur ajout:', err)
      });
    }
  }
}

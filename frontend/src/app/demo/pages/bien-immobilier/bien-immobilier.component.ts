import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BienImmobilierService } from './services/bien-immobilier.service';
import { BienImmobilier } from './models/bien-immobilier.model';
import { PieceJointeComponent } from '../piece-jointe/piece-jointe.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bien-immobilier',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, PieceJointeComponent],
  templateUrl: './bien-immobilier.component.html',
  styleUrls: ['./bien-immobilier.component.scss'],
  providers: [BienImmobilierService]
})
export class BienImmobilierComponent implements OnInit {
  biens: BienImmobilier[] = [];
  showModal = false;
  editing = false;

  bienForm: BienImmobilier = {
    id: 0,
    titre: '',
    description: '',
    adresse: '',
    statut: '',
    offreType: '',
    montant: '',
    type: { id: 0, libelle: '' },
    proprietaire: { id: 0, nomUtilisateur: '' },
    departement: { id: 0, nom: '' }
  };

  selectedBienIdForPieces?: number;

  // Pagination properties
  page: number = 1;
  totalPages: number = 1;
  total: number = 0;

  proprietaires: any[] = [];
  types: any[] = [];
  departements: any[] = [];

  selectedFiles: File[] = [];

  constructor(private bienService: BienImmobilierService, private router: Router) {}

  ngOnInit(): void {
    this.loadBiens();
  }

  // Gestion de la sélection de fichiers multiples
  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFiles = Array.from(input.files);
    }
  }

  loadBiens(page: number = 1): void {
    this.page = page;
    const pageSize = 1; // 1 élément par page
    this.bienService.getAll(page, pageSize).subscribe({
      next: response => {
        this.biens = response.data;
        this.total = response.total ?? this.biens.length;
        this.totalPages = response.totalPages ?? 1;
        this.page = response.page ?? this.page;
      },
      error: err => console.error('Erreur chargement biens:', err)
    });
  }



  openCreateModal(): void {
    this.editing = false;
    this.bienForm = {
      id: 0,
      titre: '',
      description: '',
      adresse: '',
      statut: '',
      offreType: '',
      montant: '',
      type: { id: 0, libelle: '' },
      proprietaire: { id: 0, nomUtilisateur: '' },
      departement: { id: 0, nom: '' }
    };

    this.loadProprietaires();
    this.loadTypes();
    this.loadDepartements();

    this.selectedFiles = [];
    this.showModal = true;
  }

  openEditModal(bien: BienImmobilier): void {
    this.editing = true;
    this.bienForm = { ...bien };

    // Synchronisation des objets liés
    this.bienForm.proprietaire = this.proprietaires.find(p => p.id === bien.proprietaire?.id) ?? { id: 0, nomUtilisateur: '' };
    this.bienForm.type = this.types.find(t => t.id === bien.type?.id) ?? { id: 0, libelle: '' };
    this.bienForm.departement = this.departements.find(d => d.id === bien.departement?.id) ?? { id: 0, nom: '' };

    // Chargement des listes si elles sont vides
    if (this.proprietaires.length === 0) this.loadProprietaires();
    if (this.types.length === 0) this.loadTypes();
    if (this.departements.length === 0) this.loadDepartements();

    this.selectedFiles = [];
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  loadProprietaires(): void {
    this.bienService.getProprietaires().subscribe(data => this.proprietaires = data);
  }

  loadTypes(): void {
    this.bienService.getTypes().subscribe(data => this.types = data);
  }

  loadDepartements(): void {
    this.bienService.getDepartements().subscribe(data => this.departements = data);
  }

 prevPage() {
    if (this.page > 1) {
      this.loadBiens(this.page - 1);
    }
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.loadBiens(this.page + 1);
    }
  }

    
  saveBien(event?: Event): void {
    if (event) event.preventDefault();

    const formData = new FormData();
    formData.append('titre', this.bienForm.titre);
    formData.append('description', this.bienForm.description);
    formData.append('adresse', this.bienForm.adresse);
    formData.append('statut', this.bienForm.statut);
    formData.append('montant', this.bienForm.montant);
    formData.append('offreType', this.bienForm.offreType);
    formData.append('type_id', this.bienForm.type.id.toString());
    formData.append('proprietaire_id', this.bienForm.proprietaire.id.toString());
    formData.append('departement_id', this.bienForm.departement.id.toString());

    this.selectedFiles.forEach(file => {
      formData.append('files[]', file);
    });

    if (this.editing) {
      this.bienService.updateWithFile(this.bienForm.id, formData).subscribe({
        next: updated => {
          const index = this.biens.findIndex(b => b.id === updated.id);
          if (index !== -1) this.biens[index] = updated;
          this.selectedFiles = [];
          this.closeModal();
        },
        error: err => console.error('Erreur modification:', err)
      });
    } else {
      this.bienService.createWithFile(formData).subscribe({
        next: () => {
          this.loadBiens();
          this.selectedFiles = [];
          this.closeModal();
        },
        error: err => console.error('Erreur ajout:', err)
      });
    }
  }

  deleteBien(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce bien ?')) {
      this.bienService.delete(id).subscribe({
        next: () => this.loadBiens(),
        error: err => console.error('Erreur suppression:', err)
      });
    }
  }

  managePieces(bienId: number): void {
    this.selectedBienIdForPieces = bienId;
  }

  planifierVisite(bien: BienImmobilier): void {
    this.router.navigate(['/bien-visite', bien.id]);
  }
}

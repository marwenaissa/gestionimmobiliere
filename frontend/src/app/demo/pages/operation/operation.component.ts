import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { filter } from 'rxjs/operators';

import { Operation } from './models/operation.model';
import { OperationsService } from './services/operation.service';
import { BienImmobilier } from '../bien-immobilier/models/bien-immobilier.model';
import { BienImmobilierService } from '../bien-immobilier/services/bien-immobilier.service';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [OperationsService, BienImmobilierService],
  templateUrl: './operation.component.html',
  styleUrls: ['./operation.component.scss']
})
export class OperationsComponent implements OnInit {
  operations: Operation[] = [];
  biens: BienImmobilier[] = [];

  showModal = false;
  editing = false;
  operationForm: any = {
    id: 0,
    type: '',
    bien: undefined,
    dateOperation: '',
    montant: '',
    statut: '',
    client: null,
    proprietaire: null,
    commentaire: '',
    dateDebut: '',
    dateFin: ''
  };

  showDeleteModal = false;
  operationToDelete: Operation | null = null;

  operationType: 'vente' | 'location' = 'vente';

  clients: any[] = [];
  proprietaires: any[] = [];
  loading = true;
  nomsBiens: string[] = [];

  page: number = 1;        // page courante
  limit: number = 10;       // nb d’éléments par page
  total: number = 0;       // total des éléments
  totalPages: number = 0;  // total des pages

  constructor(
    private operationsService: OperationsService,
    private biensService: BienImmobilierService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setOperationTypeFromUrl(this.router.url);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => this.setOperationTypeFromUrl(event.urlAfterRedirects));

    // Charger les listes de base
    this.loadBiens();
    this.loadClients();
    this.loadProprietaires();
  }

  private setOperationTypeFromUrl(url: string) {
    this.operationType = url.includes('/location') ? 'location' : 'vente';
    this.page = 1; // Reset page à 1 quand on change type
    this.loadOperations();
  }

  loadOperations() {
    this.loading = true;
    this.operationsService.getAll(this.page, this.limit).subscribe({
      next: response => {
        if (Array.isArray(response.data)) {
          this.operations = response.data.filter(op => op.type.toLowerCase() === this.operationType);
        } else {
          this.operations = [];
        }

        this.total = response.pagination?.total ?? 0;
        this.totalPages = response.pagination?.pages ?? 1;

        this.loading = false;
      },
      error: err => {
        console.error('Erreur chargement opérations:', err);
        this.loading = false;
      }
    });
  }

  loadBiens() {
    this.biensService.getAll(1, 1000).subscribe({
      next: data => this.biens = data.data ?? [],
      error: err => console.error('Erreur chargement biens:', err)
    });
  }

  loadNomBiens() {
    this.operationsService.getNomBiensList().subscribe({
      next: (res) => {
        this.nomsBiens = res.nomsBiens;
      },
      error: (err) => console.error('Erreur chargement noms biens', err)
    });
  }


  loadClients() {
    this.operationsService.getClient().subscribe({
      next: data => this.clients = data,
      error: err => console.error('Erreur chargement clients:', err)
    });
  }

  loadProprietaires() {
    this.operationsService.getProprietaires().subscribe({
      next: data => this.proprietaires = data,
      error: err => console.error('Erreur chargement propriétaires:', err)
    });
  }

  openCreateModal() {
    this.editing = false;
    this.operationForm = {
      id: 0,
      type: this.operationType,
      bien: undefined,
      dateOperation: '',
      montant: '',
      statut: '',
      client: null,
      proprietaire: null,
      commentaire: '',
      dateDebut: '',
      dateFin: ''
    };
    this.showModal = true;
  }

  openEditModal(op: Operation) {
    this.editing = true;
    this.operationForm = { ...op };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveOperation(event?: Event) {
    if (event) event.preventDefault();

    const payload: any = {
      type: this.operationForm.type,
      bien_id: this.operationForm.bien?.id ?? null,
      dateOperation: this.operationForm.dateOperation,
      montant: this.operationForm.montant,
      statut: this.operationForm.statut,
      commentaire: this.operationForm.commentaire
    };

    if (this.operationType === 'vente') {
      payload.client_id = this.operationForm.client?.id ?? null;
      payload.proprietaire_id = this.operationForm.proprietaire?.id ?? null;
    } else {
      payload.client_id = this.operationForm.client?.id ?? null;
      payload.proprietaire_id = this.operationForm.proprietaire?.id ?? null;
      payload.dateDebut = this.operationForm.dateDebut;
      payload.dateFin = this.operationForm.dateFin;
    }

    const obs = this.editing
      ? this.operationsService.update(this.operationForm.id, payload)
      : this.operationsService.create(payload);

    obs.subscribe({
      next: (res: any) => {
        if (this.editing) {
          const index = this.operations.findIndex(o => o.id === res.id);
          if (index !== -1) this.operations[index] = res;
        } else {
          this.operations.push(res);
        }
        this.closeModal();
        this.loadOperations();
      },
      error: err => {
        console.error('Erreur sauvegarde opération:', err);
        // On ne ferme pas le modal en cas d'erreur
      }
    });
  }

  openDeleteModal(op: Operation) {
    this.operationToDelete = op;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.operationToDelete = null;
  }

  confirmDelete() {
    if (!this.operationToDelete) return;

    this.operationsService.delete(this.operationToDelete.id!).subscribe({
      next: () => {
        this.operations = this.operations.filter(o => o.id !== this.operationToDelete!.id);
        this.closeDeleteModal();
      },
      error: err => console.error('Erreur suppression opération:', err)
    });
  }

  getClientName(op: any, role: 'client' | 'proprietaire'): string {
    if (role === 'client') {
      return `${op.client?.nom ?? ''} ${op.client?.prenom ?? ''}`.trim();
    } else {
      return `${op.proprietaire?.nom ?? ''} ${op.proprietaire?.prenom ?? ''}`.trim();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadOperations();
    }
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadOperations();
    }
  }
}

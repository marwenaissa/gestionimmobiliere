import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ClientsService } from './services/clients.service';
import { Client } from './models/client.model';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [ClientsService],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit {
  // Liste des clients
  clients: Client[] = [];

  // Formulaire de création / édition
  clientForm: Client = {
    id: 0,
    nom: '',
    prenom: '',
    email: '',
    cin: '',
    telephone: '',
    profession: ''
  };

  // Modals
  showModal = false;            // Modal ajout/modif
  editing = false;

  showDeleteModal = false;      // Modal suppression
  clientToDelete: Client | null = null;

  constructor(
    private clientsService: ClientsService,
    private cdr: ChangeDetectorRef // Ajout de ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  // Charger la liste des clients
  loadClients() {
    this.clientsService.getAll().subscribe({
      next: data => this.clients = data,
      error: err => console.error('Erreur chargement clients:', err)
    });
  }

  // Ouvrir le modal pour ajouter un client
  openCreateModal() {
    this.editing = false;
    this.clientForm = {
      id: 0,
      nom: '',
      prenom: '',
      email: '',
      cin: '',
      telephone: '',
      profession: ''
    };
    this.showModal = true;
  }

  // Ouvrir le modal pour modifier un client
  openEditModal(client: Client) {
    this.editing = true;
    this.clientForm = { ...client };
    this.showModal = true;
  }

  // Fermer le modal de création/modification
  closeModal() {
    this.showModal = false;
  }

  // Sauvegarder (ajouter ou modifier) un client
  saveClient(event?: Event) {
    if (event) event.preventDefault();

    const payload = {
      nom: this.clientForm.nom,
      prenom: this.clientForm.prenom,
      email: this.clientForm.email,
      cin: this.clientForm.cin,
      telephone: this.clientForm.telephone,
      profession: this.clientForm.profession
    };

    if (this.editing) {
      // Mise à jour d'un client existant
      this.clientsService.update(this.clientForm.id!, payload).subscribe({
        next: updated => {
          // Trouver l'index du client dans le tableau
          const index = this.clients.findIndex(c => c.id === updated.id);
          if (index !== -1) {
            // Remplacer l'ancien client par le client mis à jour
            this.clients[index] = updated;

            // Utiliser 'splice' pour une mise à jour immédiate et efficace de l'élément dans le tableau
            // this.clients.splice(index, 1, updated);

            // Forcer la détection de changement après modification
            this.cdr.detectChanges();
          }
          this.closeModal();
        },
        error: err => {
          console.error('Erreur modification client:', err);
          this.closeModal();  // Fermer le modal même en cas d'erreur
        }
      });
    } else {
      // Ajout d'un nouveau client
      this.clientsService.create(payload).subscribe({
        next: newClient => {
          // Ajouter le client au tableau
          this.clients.push(newClient);

          // Forcer la détection de changement après ajout
          this.cdr.detectChanges();

          this.closeModal();
        },
        error: err => {
          console.error('Erreur ajout client:', err);
          this.closeModal();  // Fermer le modal même en cas d'erreur
        }
      });
    }
  }

  // Ouvrir le modal de suppression
  openDeleteModal(client: Client) {
    this.clientToDelete = client;
    this.showDeleteModal = true;
  }

  // Fermer le modal de suppression
  closeDeleteModal() {
    this.clientToDelete = null;
    this.showDeleteModal = false;
  }

  // Confirmer la suppression
  // Ajout du code pour gérer la suppression correctement
confirmDelete() {
  if (this.clientToDelete) {
    this.clientsService.delete(this.clientToDelete.id!).subscribe({
      next: () => {
        // Supprimer le client localement dans le tableau après succès
        const index = this.clients.findIndex(c => c.id === this.clientToDelete?.id);
        if (index !== -1) {
          this.clients.splice(index, 1); // Retirer le client du tableau
        }
        
        // Fermer le modal
        this.closeDeleteModal();
      },
      error: err => {
        console.error('Erreur de suppression:', err);
        // Afficher un message d'erreur si nécessaire
      }
    });
  }
}

}

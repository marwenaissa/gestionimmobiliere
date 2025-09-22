import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ProprietairesService } from './services/proprietaires.service';
import { Proprietaire } from './models/proprietaire.model';

@Component({
  selector: 'app-proprietaires',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [ProprietairesService],
  templateUrl: './proprietaires.component.html',
  styleUrls: ['./proprietaires.component.scss']
})
export class ProprietairesComponent implements OnInit {
  proprietaires: Proprietaire[] = [];
  showModal = false;
  editing = false;
  proprietaireForm: Proprietaire = {
    id: 0,
    nom: '',
    prenom: '',
    email: '',
    cin: '',
    telephone: '',
    profession: '',
    nomBanque: '',
    rib: '',
    iban: ''
  };
  showDeleteModal = false;
  proprietaireToDelete: Proprietaire | null = null;

  constructor(private proprietairesService: ProprietairesService) {}

  ngOnInit(): void {
    this.loadProprietaires();
  }

  // Charger tous les propriétaires
  loadProprietaires() {
    this.proprietairesService.getAll().subscribe({
      next: data => {
        this.proprietaires = data;
      },
      error: err => {
        console.error('Erreur API:', err);
      }
    });
  }

  // Ouvrir le modal d'ajout
  openCreateModal() {
    this.editing = false;
    this.proprietaireForm = {
      id: 0,
      nom: '',
      prenom: '',
      email: '',
      cin: '',
      telephone: '',
      profession: '',
      nomBanque: '',
      rib: '',
      iban: ''
    };
    this.showModal = true; // Afficher le modal d'ajout
    console.log('Modal d\'ajout ouvert');
  }

  // Ouvrir le modal de modification
  openEditModal(proprietaire: Proprietaire) {
    this.editing = true;
    this.proprietaireForm = { ...proprietaire };
    this.showModal = true; // Afficher le modal de modification
    console.log('Modal de modification ouvert');
  }

  // Fermer le modal d'ajout/modification
  closeModal() {
    this.showModal = false;
    console.log('Modal fermé');
  }

  // Ouvrir le modal de suppression
  openDeleteModal(proprietaire: Proprietaire) {
    this.proprietaireToDelete = proprietaire;
    this.showDeleteModal = true; // Afficher le modal de suppression
    console.log('Modal de suppression ouvert');
  }

  // Fermer le modal de suppression
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.proprietaireToDelete = null;
    console.log('Modal de suppression fermé');
  }

  // Confirmer la suppression d'un propriétaire
  confirmDelete() {
    if (this.proprietaireToDelete) {
      this.proprietairesService.delete(this.proprietaireToDelete.id!).subscribe({
        next: () => {
          this.loadProprietaires();
          this.closeDeleteModal();
          console.log('Propriétaire supprimé');
        },
        error: err => {
          console.error('Erreur suppression:', err);
        }
      });
    }
  }

saveProprietaire(event?: Event) {
  if (event) event.preventDefault();
  console.log('Sauvegarde d\'un propriétaire', this.proprietaireForm);

  if (this.editing) {
    // Modifier un propriétaire existant
    this.proprietairesService.update(this.proprietaireForm.id!, this.proprietaireForm).subscribe({
      next: updated => {
        const index = this.proprietaires.findIndex(p => p.id === updated.id);
        if (index !== -1) this.proprietaires[index] = updated;
        this.closeModal(); // Fermer le modal après modification
      },
      error: err => {
        console.error('Erreur modification:', err);
      }
    });
  } else {
    // Ajouter un nouveau propriétaire
    this.proprietairesService.create(this.proprietaireForm).subscribe({
      next: newProprietaire => {
        this.proprietaires.push(newProprietaire);
        this.closeModal(); // Fermer le modal après ajout
      },
      error: err => {
        console.error('Erreur ajout:', err);
      }
    });
  }
}

}

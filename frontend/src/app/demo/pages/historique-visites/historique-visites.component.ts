import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { HistoriqueVisitesService, Visite } from './services/historique-visites.service';

@Component({
  selector: 'app-historique-visites',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './historique-visites.component.html',
  styleUrls: ['./historique-visites.component.scss'],
  providers: [HistoriqueVisitesService]
})
export class HistoriqueVisitesComponent implements OnInit {
  visites: Visite[] = [];
  page = 1;
  pageSize = 10;
  totalPages = 1;
  total = 0;

  showModal = false;
  editing = false;

  visiteForm: any = {
    id: null,
    bien: null,
    visiteur: null,
    dateProgrammee: '',
    dateReelle: '',
    statut: '',
    commentaire: ''
  };

  constructor(private historiqueService: HistoriqueVisitesService) {}

  ngOnInit(): void {
    this.loadVisites();
  }

    loadVisites() {
      this.historiqueService.getVisites(this.page, this.pageSize).subscribe(res => {
      this.visites = res.data;
      this.page = res.page;
      this.pageSize = res.pageSize;
      this.total = res.total;
      this.totalPages = res.totalPages; // ✅ important pour la pagination
});
    }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadVisites();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadVisites();
    }
  }

  openCreateModal() {
    this.editing = false;
    this.resetForm();
    this.showModal = true;
  }

  openEditModal(visite: Visite) {
    this.editing = true;
    this.visiteForm = { ...visite };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.resetForm();
  }

  private resetForm() {
    this.visiteForm = {
      id: null,
      bien: null,
      visiteur: null,
      dateProgrammee: '',
      dateReelle: '',
      statut: '',
      commentaire: ''
    };
  }
}

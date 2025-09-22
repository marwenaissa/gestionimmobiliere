import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { VisiteService } from './services/visite.service';
import { Visite, Visiteur } from './models/visite.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-bien-visite',
  templateUrl: './bien-visite.component.html',
  styleUrls: ['./bien-visite.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, FullCalendarModule, HttpClientModule],
  providers: [VisiteService]
})
export class BienVisiteComponent implements OnInit {
  bienId!: string;
  visiteurs: Visiteur[] = [];
    calendarOptions: any = {
    plugins: [dayGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',   // ✅ correct
    events: []
    };
  error: string | null = null;

  showModal = false;
  selectedVisite: Visite | null = null;

  constructor(private route: ActivatedRoute, private visiteService: VisiteService) {}

  ngOnInit(): void {
    this.bienId = this.route.snapshot.paramMap.get('id')!;
    this.loadVisiteurs();
    this.loadVisites();
  }

  loadVisiteurs(): void {
    this.visiteService.getAllVisiteurs().subscribe({
      next: (data) => (this.visiteurs = data),
      error: (err) => console.error(err)
    });
  }

  loadVisites(): void {
    this.visiteService.getVisitesByBien(this.bienId).subscribe({
      next: (visites: Visite[]) => {
        this.calendarOptions = {
          plugins: [dayGridPlugin, interactionPlugin],
          initialView: 'dayGridMonth',
          events: visites.map(v => ({
            id: v.id,
            title: v.visiteur ? `${v.visiteur.prenom} ${v.visiteur.nom}` : `Visite ${v.id}`,
            start: v.dateProgrammee,
            end: v.dateReelle || v.dateProgrammee,
            extendedProps: v,
            borderColor: this.getColorByStatut(v.statut)
          })),
          eventClick: (info: any) => this.openModal(info.event.extendedProps)
        };
      },
      error: (err) => console.error(err)
    });
  }

  openModal(visite: Visite) {
    this.selectedVisite = visite;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedVisite = null;
  }

    updateStatut(statut: string): void {
        if (!this.selectedVisite) return;

        this.visiteService.updateVisiteBien(this.selectedVisite.id, statut).subscribe({
            next: (updated) => {
            // recrée un objet avec les valeurs mises à jour
            this.selectedVisite = { ...this.selectedVisite, statut: updated.statut };

            this.loadVisites();
            this.closeModal();
            },
            error: (err) => console.error(err)
        });
    }


  getColorByStatut(statut: string): string {
    switch (statut) {
      case 'programmee': return '#3498db';
      case 'effectuee': return '#2ecc71';
      case 'annulee': return '#e74c3c';
      default: return '#95a5a6';
    }
  }
}

import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, 
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, 
  IonItem, IonLabel, IonButtons, IonButton, IonIcon,
  IonDatetime, IonSelect, IonSelectOption
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

import { DatabaseService, Product, Sale } from '../services/database.service';

addIcons({ arrowBack });

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonToolbar, IonTitle, 
    IonButtons, IonButton, IonIcon,
    CommonModule, FormsModule,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle,
    IonItem, IonLabel,
    IonDatetime, IonSelect, IonSelectOption
  ]
})
export class ReportsPage implements OnInit {

  @ViewChild('barChart', { static: false }) barChartRef!: ElementRef<HTMLCanvasElement>;

  totalSales = 0;
  lowStockProducts: Product[] = [];
  recentSales: Sale[] = [];
  originalRecentSales: Sale[] = [];

  // Filtros
  startDate: string | null = null;
  endDate: string | null = null;
  productTypeFilter: string = '';

  private productivityChart: Chart | null = null;

  constructor(private databaseService: DatabaseService) {}

  async ngOnInit() {
    await this.loadReports();
    // ✅ Renderizar gráfico después de cargar los datos
    this.renderProductivityChart();
  }

  async loadReports() {
    this.totalSales = await this.databaseService.getTotalSales();
    this.lowStockProducts = await this.databaseService.getLowStockProducts();
    this.recentSales = await this.databaseService.getSales();
    this.originalRecentSales = [...this.recentSales];
    this.recentSales = this.recentSales.slice(-10).reverse();
  }

  goBack() {
    window.history.back();
  }

  // ✅ GRÁFICO FUNCIONAL: MUESTRA LAS BARRAS CORRECTAS
  renderProductivityChart(filteredSales: Sale[] = this.originalRecentSales) {
    const ctx = this.barChartRef?.nativeElement;
    if (!ctx) return;

    if (this.productivityChart) {
      this.productivityChart.destroy();
    }

    const months = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    const monthlyData: { [key: string]: number } = {};
    months.forEach(month => monthlyData[month] = 0);

    filteredSales.forEach(sale => {
      const date = new Date(sale.date);
      const monthIndex = date.getMonth();
      if (monthIndex >= 0 && monthIndex < 12) {
        // ✅ CONVERSIÓN SEGURA A NÚMERO
        const amount = parseFloat(sale.total as any) || 0;
        monthlyData[months[monthIndex]] += amount;
      }
    });

    const labels = months;
    const data = months.map(month => monthlyData[month]);

    this.productivityChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Ventas Mensuales (COP)',
          data: data,
          backgroundColor: '#FF4081',
          borderColor: '#E91E63',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#333',
              font: { size: 14 }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#666'
            },
            grid: {
              color: 'rgba(0,0,0,0.1)'
            }
          },
          x: {
            ticks: {
              color: '#666'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  applyFilters() {
    let filtered = [...this.originalRecentSales];

    if (this.startDate) {
      const start = new Date(this.startDate);
      filtered = filtered.filter(sale => new Date(sale.date) >= start);
    }

    if (this.endDate) {
      const end = new Date(this.endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter(sale => new Date(sale.date) <= end);
    }

    if (this.productTypeFilter) {
      filtered = filtered.filter(sale => 
        sale.productCategory?.toLowerCase() === this.productTypeFilter.toLowerCase()
      );
    }

    this.recentSales = filtered.slice(-10).reverse();
    this.renderProductivityChart(filtered);
  }

  clearFilters() {
    this.startDate = null;
    this.endDate = null;
    this.productTypeFilter = '';
    this.recentSales = this.originalRecentSales.slice(-10).reverse();
    this.renderProductivityChart(this.originalRecentSales);
  }
}
import { Component, AfterViewInit } from '@angular/core';
import { PrimeIcons, MenuItem } from 'primeng/api';
import { Sidebar } from './sidebar/sidebar';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  imports: [Sidebar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements AfterViewInit {

  items: MenuItem[] = [];

  ngOnInit() {
    this.items = [
      {
        label: 'New',
        icon: PrimeIcons.PLUS,
      },
      {
        label: 'Delete',
        icon: PrimeIcons.TRASH
      }
    ];
  }

  ngAfterViewInit() {

    new Chart("incomeExpenseChart", {
      type: 'line',
      data: {
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
        datasets: [
          {
            label: 'Ingresos',
            data: [1200, 1900, 3000, 2500, 3200, 4100],
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34,197,94,0.15)',
            tension: 0.45,
            pointRadius: 4,
            pointHoverRadius: 6,
            fill: true
          },
          {
            label: 'Gastos',
            data: [800, 1200, 1400, 1600, 1800, 2000],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239,68,68,0.15)',
            tension: 0.45,
            pointRadius: 4,
            pointHoverRadius: 6,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            labels: {
              color: '#9ca3af'
            }
          }
        },
        scales: {
          x: {
            offset: false,
            grid: {
              color: '#1f2937'
            },
            ticks: {
              color: '#9ca3af'
            }
          },
          y: {
            grid: {
              color: '#1f2937'
            },
            ticks: {
              color: '#9ca3af'
            }
          }
        }
      }
    });

    new Chart("expenseCategoryChart", {
      type: 'doughnut',
      data: {
        labels: ['Comida', 'Transporte', 'Servicios', 'Entretenimiento'],
        datasets: [{
          data: [400, 200, 300, 150],
          backgroundColor: [
            '#6366f1',
            '#22c55e',
            '#f59e0b',
            '#ef4444'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#9ca3af',
              boxWidth: 14,
              padding: 20
            }
          }
        }
      }
    });

  }
}
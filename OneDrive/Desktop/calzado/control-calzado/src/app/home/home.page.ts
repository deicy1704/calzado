// src/app/home/home.page.ts

import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatabaseService, Product, Sale } from '../services/database.service';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    RouterModule,
    FormsModule
  ],
})
export class HomePage implements OnInit {
  // Datos del dashboard (opcional)
  totalSales = 0;
  productsSold = 0;
  lowStockProducts = 0;
  totalProducts = 0;

  // Lista de productos
  products: Product[] = [];
  originalProducts: Product[] = []; // Copia original para filtrado

  // Variable para la búsqueda
  searchTerm: string = '';

  constructor(
    private router: Router,
    private databaseService: DatabaseService,
    private authService: AuthService,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    try {
      await this.loadDashboardData();
      await this.loadProducts();
    } catch (error) {
      console.error('Error en ngOnInit:', error);
    }
  }

  async ionViewWillEnter() {
    await this.loadProducts();
  }

  async loadDashboardData() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const sales: Sale[] = await this.databaseService.getSales();
    const products: Product[] = await this.databaseService.getProducts();

    const monthlySales = sales.filter((sale: Sale) => {
      const saleDate = new Date(sale.date);
      return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
    });

    this.totalSales = monthlySales.reduce((sum: number, sale: Sale) => sum + sale.total, 0);
    this.productsSold = monthlySales.reduce((sum: number, sale: Sale) => sum + sale.quantity, 0);
    this.totalProducts = products.length;
    this.lowStockProducts = products.filter((product: Product) => product.stock < 5).length;
  }

  async loadProducts() {
    try {
      this.products = await this.databaseService.getProducts();
      this.originalProducts = [...this.products];
      console.log('✅ Productos cargados:', this.products.length);
    } catch (error) {
      console.error('❌ Error al cargar productos:', error);
      this.products = [];
    }
  }

  // ✅ Método para filtrar productos por nombre o categoría
  filterProducts() {
    if (!this.searchTerm.trim()) {
      this.products = [...this.originalProducts];
    } else {
      const term = this.searchTerm.toLowerCase().trim();
      this.products = this.originalProducts.filter(product => 
        product.name.toLowerCase().includes(term) || 
        product.category.toLowerCase().includes(term)
      );
    }
  }

  // ✅ Manejar error de carga de imagen
  onImageError(event: any): void {
    event.target.src = 'assets/default-shoe.png'; // Imagen por defecto
  }

  // ✅ VENDER DIRECTAMENTE sin confirmación
  async sellProduct(product: Product) {
    if (product.stock <= 0) {
      const toast = await this.toastController.create({
        message: '⚠️ No hay stock disponible',
        duration: 2000,
        color: 'warning',
        position: 'top'
      });
      await toast.present();
      return;
    }

    try {
      // ✅ OBJETO SALE COMPLETO - TODOS LOS CAMPOS OBLIGATORIOS
      const sale: Sale = {
        id: Date.now().toString(),
        productId: product.id,
        productName: product.name,
        productCategory: product.category,
        productImage: product.image || '',
        size: product.size,
        quantity: 1,
        price: product.price,
        total: product.price,
        date: new Date().toISOString().split('T')[0] // Formato: YYYY-MM-DD
      };

      await this.databaseService.saveSale(sale);
      product.stock -= 1;

      const successToast = await this.toastController.create({
        message: `✅ Producto vendido: ${product.name}`,
        duration: 2500,
        color: 'success',
        position: 'top'
      });
      await successToast.present();

      if (product.stock < 5) {
        const lowStockToast = await this.toastController.create({
          message: `📦 Stock bajo: solo quedan ${product.stock} unidades`,
          duration: 3000,
          color: 'warning',
          position: 'bottom'
        });
        await lowStockToast.present();
      }

      await this.loadProducts();

    } catch (error) {
      console.error('❌ Error al registrar la venta:', error);
      const errorToast = await this.toastController.create({
        message: '❌ Error al registrar la venta',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      await errorToast.present();
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
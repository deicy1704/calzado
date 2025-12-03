// src/app/sale/sale.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { DatabaseService, Product, Sale } from '../services/database.service';

addIcons({ arrowBack });

@Component({
  selector: 'app-sale',
  templateUrl: './sale.page.html',
  styleUrls: ['./sale.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule
  ],
})
export class SalePage implements OnInit {
  products: Product[] = [];
  selectedProduct: Product | null = null;
  quantity: number = 1;
  recentSales: Sale[] = [];

  constructor(
    private databaseService: DatabaseService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    await this.loadProducts();
    await this.loadSales();
  }

  async loadProducts() {
    this.products = await this.databaseService.getProducts();
  }

  async loadSales() {
    this.recentSales = await this.databaseService.getSales();
    this.recentSales = this.recentSales
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }

  selectProduct(product: Product) {
    this.selectedProduct = product;
    this.quantity = 1;
  }

  async makeSale() {
    if (!this.selectedProduct || this.quantity < 1) return;

    const sale: Sale = {
      id: Date.now().toString(),
      productId: this.selectedProduct.id,
      productName: this.selectedProduct.name,
      productCategory: this.selectedProduct.category,
      productImage: this.selectedProduct.image ?? '',
      size: this.selectedProduct.size,
      quantity: this.quantity,
      price: this.selectedProduct.price,
      total: this.quantity * this.selectedProduct.price,
      date: new Date().toISOString().split('T')[0]
    };

    try {
      await this.databaseService.saveSale(sale);
      this.selectedProduct.stock -= this.quantity;
      await this.databaseService.updateProduct(this.selectedProduct);
      await this.loadProducts();
      await this.loadSales();
      this.selectedProduct = null;
      this.quantity = 1;
    } catch (error) {
      console.error('Error al registrar venta:', error);
      const toast = await this.toastController.create({
        message: 'Error al registrar la venta',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  // ✅ VENTANA DE EDICIÓN CON PRECIO EN FORMATO COP ($78.000)
  async editSale(sale: Sale) {
    let product: Product | null = null;
    if (sale.productId) {
      try {
        product = await this.databaseService.getProductById(sale.productId);
      } catch (error) {
        console.warn('Producto no encontrado:', sale.productId);
      }
    }

    const stock = product?.stock ?? 0;
    const imageUrl = sale.productImage ? `assets/imagenes/${sale.productImage}` : '';

    // ✅ Creamos el modal personalizado
    const modal = document.createElement('div');
    modal.innerHTML = `
      <style>
        .edit-overlay {
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 100%;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 20px;
        }
        .edit-card {
          width: 100%;
          max-width: 480px;
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }
        .card-header {
          padding: 20px;
          background: #f8f9fa;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .card-header h3 {
          margin: 0;
          font-weight: 600;
          color: #333;
        }
        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #888;
        }
        .card-body {
          padding: 20px;
        }
        .product-row {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #eee;
        }
        .prod-img {
          width: 80px;
          height: 80px;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
        }
        .prod-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .prod-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .info-line {
          font-size: 14px;
          margin: 3px 0;
          color: #555;
        }
        .info-line strong {
          color: #333;
          font-weight: 600;
        }
        .form-group {
          margin: 18px 0;
        }
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #444;
        }
        .form-group input {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 16px;
          box-sizing: border-box;
        }
        .card-footer {
          display: flex;
          gap: 12px;
          padding: 0 20px 20px;
        }
        .btn {
          flex: 1;
          padding: 12px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 16px;
          cursor: pointer;
          border: none;
        }
        .btn-outline {
          background: white;
          color: #555;
          border: 1px solid #ddd;
        }
        .btn-primary {
          background: #3880ff;
          color: white;
        }
        .btn-outline:hover { background: #f1f1f1; }
        .btn-primary:hover { background: #0056b3; }
      </style>

      <div class="edit-overlay" id="overlay">
        <div class="edit-card">
          <div class="card-header">
            <h3>Editar Venta</h3>
            <button class="close-btn" id="closeModal">&times;</button>
          </div>
          <div class="card-body">
            <div class="product-row">
              <div class="prod-img">
                ${imageUrl ? `<img src="${imageUrl}" alt="Producto">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#f0f0f0;color:#999;font-size:12px;">Sin imagen</div>`}
              </div>
              <div class="prod-info">
                <div class="info-line"><strong>Producto:</strong> ${sale.productName}</div>
                <div class="info-line"><strong>Talla:</strong> ${sale.size}</div>
                <!-- ✅ CORRECCIÓN: Multiplicar por 1000 y formatear como COP -->
                <div class="info-line"><strong>Precio:</strong> $${(sale.price * 1000).toLocaleString('es-CO', { minimumFractionDigits: 0 })}</div>
                <div class="info-line"><strong>Stock:</strong> ${stock}</div>
              </div>
            </div>

            <!-- ✅ CAMPO EDITABLE DE CANTIDAD -->
            <div class="form-group">
              <label for="editQty">Nueva cantidad</label>
              <input type="number" id="editQty" min="1" value="${sale.quantity}" />
            </div>
          </div>
          <div class="card-footer">
            <button class="btn btn-outline" id="btnCancel">Cancelar</button>
            <button class="btn btn-primary" id="btnSave">Actualizar</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const overlay = modal.querySelector('#overlay') as HTMLElement;
    const closeBtn = modal.querySelector('#closeModal') as HTMLElement;
    const btnCancel = modal.querySelector('#btnCancel') as HTMLElement;
    const btnSave = modal.querySelector('#btnSave') as HTMLElement;
    const qtyInput = modal.querySelector('#editQty') as HTMLInputElement;

    const removeModal = () => {
      document.body.removeChild(modal);
    };

    const handleCancel = () => removeModal();

    const handleSave = () => {
      const newQty = parseInt(qtyInput.value, 10);
      
      // ✅ VALIDACIÓN: asegura que la cantidad sea válida
      if (isNaN(newQty) || newQty < 1) {
        this.showToast('Por favor ingresa una cantidad válida (mínimo 1)', 'warning');
        return;
      }

      // ✅ VALIDACIÓN: no permite vender más de lo que hay en stock
      const stockDiff = newQty - sale.quantity;
      if (stockDiff > stock) {
        this.showToast(`No hay suficiente stock. Solo hay ${stock} unidades disponibles.`, 'danger');
        return;
      }

      // ✅ ACTUALIZA LA VENTA Y EL STOCK
      (async () => {
        try {
          await this.databaseService.updateSale({
            ...sale,
            quantity: newQty,
            total: newQty * sale.price
          });

          if (product) {
            product.stock -= stockDiff;
            await this.databaseService.updateProduct(product);
          }

          await this.loadSales();
          this.showToast('Venta actualizada correctamente', 'success');
        } catch (err) {
          console.error('Error al actualizar:', err);
          this.showToast('No se pudo actualizar la venta', 'danger');
        } finally {
          removeModal();
        }
      })();
    };

    // ✅ Eventos: permiten editar y guardar
    closeBtn.addEventListener('click', handleCancel);
    btnCancel.addEventListener('click', handleCancel);
    btnSave.addEventListener('click', handleSave);

    // Enfocar el campo de cantidad al abrir
    qtyInput.focus();
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, duration: 2000, color });
    toast.present();
  }

  // ✅ Eliminar venta
  async deleteSale(sale: Sale) {
    const alert = await this.alertController.create({
      header: 'Confirmar',
      message: `¿Eliminar la venta de "${sale.productName}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            try {
              await this.databaseService.deleteSale(sale.id);
              if (sale.productId) {
                const product = await this.databaseService.getProductById(sale.productId);
                if (product) {
                  product.stock += sale.quantity;
                  await this.databaseService.updateProduct(product);
                }
              }
              await this.loadSales();
              this.showToast('Venta eliminada', 'success');
            } catch (error) {
              console.error('Error al eliminar:', error);
              this.showToast('Error al eliminar', 'danger');
            }
          }
        }
      ]
    });
    alert.present();
  }

  goBack() {
    window.history.back();
  }
}
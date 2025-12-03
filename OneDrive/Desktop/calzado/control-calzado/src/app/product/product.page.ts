import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonButtons,
  IonIcon,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle
} from '@ionic/angular/standalone';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { DatabaseService, Product } from '../services/database.service';
import { addIcons } from 'ionicons';
import { add, arrowBack } from 'ionicons/icons';

addIcons({ add, arrowBack });

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonButtons,
    IonIcon,
    CommonModule,
    FormsModule,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle
  ]
})
export class ProductPage implements OnInit {
  products: Product[] = [];
  newProduct: Product = this.resetProduct();
  isEditing = false;
  showForm = false;

  // ✅ Lista de imágenes disponibles desde assets/imagenes
  availableImages = [
    { name: 'casual1.jpg', label: 'Casual 1' },
    { name: 'casual2.jpg', label: 'Casual 2' },
    { name: 'casual3.jpg', label: 'Casual 3' },
    { name: 'casual4.jpg', label: 'Casual 4' },
    { name: 'casual5.jpg', label: 'Casual 5' },
    { name: 'casual6.jpg', label: 'Casual 6' },
    { name: 'casual7.jpg', label: 'Casual 7' },
    { name: 'deportivo1.jpg', label: 'Deportivo 1' },
    { name: 'deportivo2.jpg', label: 'Deportivo 2' },
    { name: 'deportivo3.jpg', label: 'Deportivo 3' },
    { name: 'deportivo4.jpg', label: 'Deportivo 4' },
    { name: 'deportivo5.jpg', label: 'Deportivo 5' },
    { name: 'deportivo6.jpg', label: 'Deportivo 6' },
    { name: 'deportivo7.jpg', label: 'Deportivo 7' },
  ];

  constructor(
    private databaseService: DatabaseService,
    private alertController: AlertController,
    private toastController: ToastController,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  resetProduct(): Product {
    return {
      id: '',
      name: '',
      category: '',
      size: '',
      stock: 0,
      price: 0,
      cost: 0,
      date: '',
      image: '' // Guardará el nombre del archivo (ej: 'deportivo1.jpg')
    };
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async loadProducts() {
    try {
      this.products = await this.databaseService.getProducts();
    } catch (error) {
      const toast = await this.toastController.create({
        message: 'Error al cargar productos',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  toggleForm() {
    this.showForm = true;
    this.isEditing = false;
    this.newProduct = this.resetProduct();
  }

  cancelForm() {
    this.showForm = false;
    this.isEditing = false;
    this.newProduct = this.resetProduct();
  }

  async handleSubmit() {
    if (this.isEditing) {
      await this.updateProduct();
    } else {
      await this.addProduct();
    }
  }

  async addProduct() {
    if (!this.newProduct.name || !this.newProduct.category || !this.newProduct.size) {
      const toast = await this.toastController.create({
        message: 'Complete los campos requeridos',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    try {
      this.newProduct.id = Date.now().toString();
      if (!this.newProduct.date) {
        this.newProduct.date = new Date().toISOString().split('T')[0];
      }
      await this.databaseService.saveProduct(this.newProduct);
      const toast = await this.toastController.create({
        message: 'Producto agregado',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.cancelForm();
      this.loadProducts();
    } catch (error) {
      const toast = await this.toastController.create({
        message: 'Error al agregar',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  editProduct(product: Product) {
    this.newProduct = { ...product };
    this.isEditing = true;
    this.showForm = true;
  }

  async updateProduct() {
    if (!this.newProduct.id) return;
    try {
      await this.databaseService.updateProduct(this.newProduct);
      const toast = await this.toastController.create({
        message: 'Producto actualizado',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.cancelForm();
      this.loadProducts();
    } catch (error) {
      const toast = await this.toastController.create({
        message: 'Error al actualizar',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  async deleteProduct(product: Product) {
    const alert = await this.alertController.create({
      header: 'Confirmar',
      message: `¿Eliminar "${product.name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            try {
              await this.databaseService.deleteProduct(product.id);
              const toast = await this.toastController.create({
                message: 'Producto eliminado',
                duration: 2000,
                color: 'success'
              });
              toast.present();
              this.loadProducts();
            } catch (error) {
              const toast = await this.toastController.create({
                message: 'Error al eliminar',
                duration: 2000,
                color: 'danger'
              });
              toast.present();
            }
          }
        }
      ]
    });
    alert.present();
  }
}
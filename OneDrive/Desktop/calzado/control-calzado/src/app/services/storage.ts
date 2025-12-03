import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';

export interface Product {
  id: string;
  name: string;
  category: string;
  size: string;
  stock: number;
  price: number;
  cost: number;
  image?: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  size: string;
  quantity: number;
  price: number;
  date: string;
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    this._storage = this.storage;
  }

  // Product methods
  async getProducts(): Promise<Product[]> {
    if (!this._storage) await this.init();
    const products = await this._storage?.get('products') || [];
    return products;
  }

  async saveProduct(product: Product): Promise<void> {
    if (!this._storage) await this.init();
    const products = await this.getProducts();
    products.push(product);
    await this._storage?.set('products', products);
  }

  async updateProduct(product: Product): Promise<void> {
    if (!this._storage) await this.init();
    const products = await this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index !== -1) {
      products[index] = product;
      await this._storage?.set('products', products);
    }
  }

  // Sale methods
  async getSales(): Promise<Sale[]> {
    if (!this._storage) await this.init();
    const sales = await this._storage?.get('sales') || [];
    return sales;
  }

  async saveSale(sale: Sale): Promise<void> {
    if (!this._storage) await this.init();
    const sales = await this.getSales();
    sales.push(sale);
    await this._storage?.set('sales', sales);

    // Update product stock
    const products = await this.getProducts();
    const product = products.find(p => p.id === sale.productId);
    if (product) {
      product.stock -= sale.quantity;
      await this.updateProduct(product);
    }
  }
}

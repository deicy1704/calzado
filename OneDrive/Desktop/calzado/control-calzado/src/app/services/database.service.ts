import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Storage } from '@ionic/storage';

export interface Product {
  id: string;
  name: string;
  category: string;
  size: string;
  stock: number;
  price: number;
  cost: number;
  date: string;
  image?: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  productCategory: string;
  productImage: string;
  size: string;
  quantity: number;
  price: number;
  total: number;
  date: string;
}

export interface Production {
  id: string;
  date: string;
  productType: string;
  quantity: number;
  operationalCost: number;
  revenue: number;
}

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private sqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private dbName = 'calzado.db';
  private storage: Storage | null = null;
  private useSQLite = true;

  constructor() {
    console.log('DatabaseService constructor called');
    this.init().catch(error => {
      console.error('DatabaseService init failed in constructor:', error);
    });
  }

  async init() {
    try {
      console.log('=== DATABASE INIT START ===');
      this.db = await this.sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);
      console.log('✅ SQLite connection created, db object:', this.db);

      if (this.db) {
        console.log('Opening SQLite database...');
        await this.db.open();
        console.log('✅ SQLite database opened successfully');

        console.log('Creating SQLite tables...');
        await this.createTables();
        console.log('✅ SQLite tables created successfully');

        await this.insertSampleData();
        this.useSQLite = true;
        console.log('=== SQLITE INIT COMPLETE ===');
      } else {
        throw new Error('SQLite connection returned null');
      }
    } catch (sqliteError) {
      console.warn('❌ SQLite initialization failed, falling back to Ionic Storage:', sqliteError);
      try {
        this.storage = new Storage();
        await this.storage.create();
        this.useSQLite = false;
        console.log('✅ Ionic Storage initialized successfully');
        console.log('=== IONIC STORAGE INIT COMPLETE ===');
      } catch (storageError) {
        console.error('❌ Both SQLite and Ionic Storage failed!');
        console.error('SQLite error:', sqliteError);
        console.error('Storage error:', storageError);
        throw new Error('No database storage available');
      }
    }
  }

  private async createTables() {
    if (!this.db) return;

    const productsTable = `
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        size TEXT,
        stock INTEGER,
        price REAL,
        cost REAL,
        date TEXT,
        image TEXT
      );
    `;

    const salesTable = `
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        productId TEXT,
        productName TEXT,
        productCategory TEXT,
        productImage TEXT,
        size TEXT,
        quantity INTEGER,
        price REAL,
        total REAL,
        date TEXT,
        FOREIGN KEY (productId) REFERENCES products (id)
      );
    `;

    const productionTable = `
      CREATE TABLE IF NOT EXISTS production (
        id TEXT PRIMARY KEY,
        date TEXT,
        productType TEXT,
        quantity INTEGER,
        operationalCost REAL,
        revenue REAL
      );
    `;

    await this.db.execute(productsTable);
    await this.db.execute(salesTable);
    await this.db.execute(productionTable);

    // ✅ Migración: añadir columnas si no existen
    try {
      const check = await this.db.query("PRAGMA table_info(sales)");
      const columns = check.values?.map((col: any) => col.name) || [];

      if (!columns.includes('productImage')) {
        await this.db.execute('ALTER TABLE sales ADD COLUMN productImage TEXT');
        console.log('✅ Columna productImage añadida a sales');
      }

      if (!columns.includes('total')) {
        await this.db.execute('ALTER TABLE sales ADD COLUMN total REAL');
        console.log('✅ Columna total añadida a sales');
      }

      if (!columns.includes('productCategory')) {
        await this.db.execute('ALTER TABLE sales ADD COLUMN productCategory TEXT');
        console.log('✅ Columna productCategory añadida a sales');
      }
    } catch (migrateError) {
      console.warn('⚠️ Error en migración de tabla sales:', migrateError);
    }
  }

  private async insertSampleData() {
    if (!this.db) return;

    const existingProducts = await this.db.query('SELECT COUNT(*) as count FROM products');
    if (existingProducts.values?.[0]?.count > 0) return;

    const products = [
      // 👟 DEPORTIVO
      { id: '1', name: 'Zapatillas Deportivas Negras', category: 'Deportivo', size: '42', stock: 15, price: 250000, cost: 150000, date: '2024-01-15', image: 'deportivo1.jpg' },
      { id: '2', name: 'Tenis Running Azul', category: 'Deportivo', size: '40', stock: 12, price: 180000, cost: 100000, date: '2024-02-10', image: 'deportivo2.jpg' },
      { id: '3', name: 'Zapatos para Fútbol', category: 'Deportivo', size: '43', stock: 8, price: 220000, cost: 130000, date: '2024-03-05', image: 'deportivo3.jpg' },
      { id: '4', name: 'Deportivas Urbanas Blancas', category: 'Deportivo', size: '39', stock: 20, price: 150000, cost: 90000, date: '2024-04-20', image: 'deportivo4.jpg' },
      { id: '5', name: 'Zapatillas para Gimnasio', category: 'Deportivo', size: '41', stock: 10, price: 200000, cost: 120000, date: '2024-05-12', image: 'deportivo5.jpg' },

      // 👞 CASUAL
      { id: '6', name: 'Mocasines Casuales Marrones', category: 'Casual', size: '38', stock: 10, price: 150000, cost: 80000, date: '2024-06-08', image: 'casual1.jpg' },
      { id: '7', name: 'Zapatos Casuales Negros', category: 'Casual', size: '40', stock: 14, price: 120000, cost: 70000, date: '2024-07-15', image: 'casual2.jpg' },
      { id: '8', name: 'Sandalias Casuales', category: 'Casual', size: '37', stock: 18, price: 80000, cost: 40000, date: '2024-08-22', image: 'casual3.jpg' },
      { id: '9', name: 'Tenis Casuales Grises', category: 'Casual', size: '42', stock: 16, price: 130000, cost: 75000, date: '2024-09-10', image: 'casual4.jpg' },
      { id: '10', name: 'Bailarinas Casuales', category: 'Casual', size: '36', stock: 12, price: 100000, cost: 60000, date: '2024-10-05', image: 'casual5.jpg' }
    ];

    for (const product of products) {
      await this.db.run(
        'INSERT INTO products (id, name, category, size, stock, price, cost, date, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [product.id, product.name, product.category, product.size, product.stock, product.price, product.cost, product.date, product.image]
      );
    }

    // Generar ventas de ejemplo
    const now = new Date();
    const sales = [];
    for (let i = 0; i < 10; i++) {
      const saleDate = new Date(now.getFullYear(), now.getMonth() - i, Math.floor(Math.random() * 28) + 1);
      const numSales = Math.floor(Math.random() * 15) + 3;

      for (let j = 0; j < numSales; j++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        sales.push({
          id: `sale_${i}_${j}`,
          productId: product.id,
          productName: product.name,
          productCategory: product.category,
          productImage: product.image || '',
          size: product.size,
          quantity: quantity,
          price: product.price,
          total: product.price * quantity,
          date: saleDate.toISOString().split('T')[0]
        });
      }
    }

    for (const sale of sales) {
      await this.db.run(
        'INSERT INTO sales (id, productId, productName, productCategory, productImage, size, quantity, price, total, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [sale.id, sale.productId, sale.productName, sale.productCategory, sale.productImage, sale.size, sale.quantity, sale.price, sale.total, sale.date]
      );
    }
  }

  // --- PRODUCTOS ---

  async getProducts(): Promise<Product[]> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT * FROM products');
      return result.values as Product[] || [];
    } else if (!this.useSQLite && this.storage) {
      return await this.storage.get('products') || [];
    }
    return [];
  }

  async saveProduct(product: Product): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run(
        'INSERT INTO products (id, name, category, size, stock, price, cost, date, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [product.id, product.name, product.category, product.size, product.stock, product.price, product.cost, product.date, product.image || '']
      );
    } else if (!this.useSQLite && this.storage) {
      const products = await this.storage.get('products') || [];
      products.push(product);
      await this.storage.set('products', products);
    }
  }

  async updateProduct(product: Product): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run(
        'UPDATE products SET name = ?, category = ?, size = ?, stock = ?, price = ?, cost = ?, date = ?, image = ? WHERE id = ?',
        [product.name, product.category, product.size, product.stock, product.price, product.cost, product.date, product.image || '', product.id]
      );
    } else if (!this.useSQLite && this.storage) {
      const products = await this.storage.get('products') || [];
      const index = products.findIndex((p: Product) => p.id === product.id);
      if (index !== -1) {
        products[index] = product;
        await this.storage.set('products', products);
      }
    }
  }

  async deleteProduct(id: string): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run('DELETE FROM products WHERE id = ?', [id]);
    } else if (!this.useSQLite && this.storage) {
      const products = await this.storage.get('products') || [];
      await this.storage.set('products', products.filter((p: Product) => p.id !== id));
    }
  }

  // --- VENTAS ---

  async getSales(): Promise<Sale[]> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT * FROM sales');
      return result.values as Sale[] || [];
    } else if (!this.useSQLite && this.storage) {
      return await this.storage.get('sales') || [];
    }
    return [];
  }

  async saveSale(sale: Sale): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run(
        'INSERT INTO sales (id, productId, productName, productCategory, productImage, size, quantity, price, total, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [sale.id, sale.productId, sale.productName, sale.productCategory, sale.productImage, sale.size, sale.quantity, sale.price, sale.total, sale.date]
      );
    } else if (!this.useSQLite && this.storage) {
      const sales = await this.storage.get('sales') || [];
      sales.push(sale);
      await this.storage.set('sales', sales);
    }

    // Actualizar stock
    const product = await this.getProductById(sale.productId);
    if (product) {
      product.stock -= sale.quantity;
      await this.updateProduct(product);
    }
  }

  // ✅ MÉTODO AÑADIDO: Actualizar venta
  async updateSale(sale: Sale): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run(
        'UPDATE sales SET productId = ?, productName = ?, productCategory = ?, productImage = ?, size = ?, quantity = ?, price = ?, total = ?, date = ? WHERE id = ?',
        [sale.productId, sale.productName, sale.productCategory, sale.productImage, sale.size, sale.quantity, sale.price, sale.total, sale.date, sale.id]
      );
    } else if (!this.useSQLite && this.storage) {
      const sales = await this.storage.get('sales') || [];
      const index = sales.findIndex((s: Sale) => s.id === sale.id);
      if (index !== -1) {
        sales[index] = sale;
        await this.storage.set('sales', sales);
      }
    }
  }

  // ✅ MÉTODO AÑADIDO: Eliminar venta
  async deleteSale(id: string): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run('DELETE FROM sales WHERE id = ?', [id]);
    } else if (!this.useSQLite && this.storage) {
      const sales = await this.storage.get('sales') || [];
      await this.storage.set('sales', sales.filter((s: Sale) => s.id !== id));
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT * FROM products WHERE id = ?', [id]);
      return result.values?.[0] as Product || null;
    } else if (!this.useSQLite && this.storage) {
      const products = await this.storage.get('products') || [];
      return products.find((p: Product) => p.id === id) || null;
    }
    return null;
  }

  // --- OTROS MÉTODOS (Producción, etc.) ---

  async getProductions(): Promise<Production[]> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT * FROM production');
      return result.values as Production[] || [];
    } else if (!this.useSQLite && this.storage) {
      return await this.storage.get('production') || [];
    }
    return [];
  }

  async saveProduction(production: Production): Promise<void> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      await this.db.run(
        'INSERT INTO production (id, date, productType, quantity, operationalCost, revenue) VALUES (?, ?, ?, ?, ?, ?)',
        [production.id, production.date, production.productType, production.quantity, production.operationalCost, production.revenue]
      );
    } else if (!this.useSQLite && this.storage) {
      const productions = await this.storage.get('production') || [];
      productions.push(production);
      await this.storage.set('production', productions);
    }
  }

  async getTotalSales(): Promise<number> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT SUM(total) as total FROM sales');
      return result.values?.[0]?.total || 0;
    } else if (!this.useSQLite && this.storage) {
      const sales = await this.storage.get('sales') || [];
      return sales.reduce((sum: number, sale: Sale) => sum + sale.total, 0);
    }
    return 0;
  }

  async getLowStockProducts(threshold: number = 10): Promise<Product[]> {
    if (!this.db && !this.storage) await this.init();
    if (this.useSQLite && this.db) {
      const result = await this.db.query('SELECT * FROM products WHERE stock <= ?', [threshold]);
      return result.values as Product[];
    } else if (!this.useSQLite && this.storage) {
      const products = await this.storage.get('products') || [];
      return products.filter((p: Product) => p.stock <= threshold);
    }
    return [];
  }

  async closeConnection() {
    if (this.db) {
      await this.sqlite.closeConnection(this.dbName, false);
    }
  }
}
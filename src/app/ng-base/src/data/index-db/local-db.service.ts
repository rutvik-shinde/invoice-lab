/**
 * Simulates our IndexedDB data layer (async reads/writes with latency).
 *
 * FRAGILE AREA: in the real app, past sync bugs came from the data layer.
 * Do not change this folder without asking the lead first.
 */
import { Injectable } from '@angular/core';
import { Client, Invoice, Product } from '../../models/models';

const DELAY_MS = 150;

type Tables = {
  products: Product[];
  clients: Client[];
  invoices: Invoice[];
};

function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const ADJECTIVES = ['Steel', 'Cotton', 'Premium', 'Basic', 'Smart', 'Classic', 'Mini', 'Pro', 'Eco', 'Ultra'];
const NOUNS = ['Bolt', 'Shirt', 'Cable', 'Chair', 'Lamp', 'Bottle', 'Notebook', 'Router', 'Bag', 'Pen'];
const FIRST = ['Asha', 'Ravi', 'Meera', 'Karan', 'Neha', 'Vikram', 'Pooja', 'Arjun', 'Sneha', 'Rahul'];
const LAST = ['Traders', 'Enterprises', 'Retail', 'Stores', 'Industries', 'Mart', 'Supplies', 'Agency'];
const CITIES = ['Pune', 'Mumbai', 'Nagpur', 'Delhi', 'Bengaluru', 'Chennai', 'Hyderabad', 'Indore'];
const TAX_RATES = [0, 5, 12, 18, 28];

function buildTables(): Tables {
  const rnd = seededRandom(42);
  const pick = <T>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];

  const products: Product[] = Array.from({ length: 5000 }, (_, i) => ({
    id: i + 1,
    name: `${pick(ADJECTIVES)} ${pick(NOUNS)} ${i + 1}`,
    sku: `SKU-${String(i + 1).padStart(5, '0')}`,
    price: Math.round(rnd() * 500000) / 100,
    taxRate: pick(TAX_RATES),
    active: rnd() > 0.15,
  }));

  const clients: Client[] = Array.from({ length: 2000 }, (_, i) => {
    const name = `${pick(FIRST)} ${pick(LAST)} ${i + 1}`;
    return {
      id: i + 1,
      name,
      email: `client${i + 1}@example.com`,
      city: pick(CITIES),
    };
  });

  const invoices: Invoice[] = Array.from({ length: 1500 }, (_, i) => {
    const items = Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => {
      const p = pick(products);
      return { productId: p.id, quantity: 1 + Math.floor(rnd() * 10), price: p.price, taxRate: p.taxRate };
    });
    const day = 1 + Math.floor(rnd() * 28);
    const month = 1 + Math.floor(rnd() * 12);
    const roll = rnd();
    return {
      id: i + 1,
      number: `INV-2026-${String(i + 1).padStart(5, '0')}`,
      clientId: pick(clients).id,
      date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      items,
      discountPercent: pick([0, 0, 0, 5, 10, 15]),
      paid: roll < 0.4 ? 999999 : roll < 0.7 ? Math.round(rnd() * 100000) / 100 : 0,
    };
  });

  return { products, clients, invoices };
}

@Injectable({ providedIn: 'root' })
export class LocalDbService {
  private readonly tables: Tables = buildTables();

  getAll<K extends keyof Tables>(table: K): Promise<Tables[K]> {
    return new Promise((resolve) => setTimeout(() => resolve(this.tables[table]), DELAY_MS));
  }

  getById<K extends keyof Tables>(table: K, id: number): Promise<Tables[K][number] | undefined> {
    return new Promise((resolve) =>
      setTimeout(() => resolve((this.tables[table] as { id: number }[]).find((r) => r.id === id) as Tables[K][number]), DELAY_MS),
    );
  }

  put<K extends keyof Tables>(table: K, row: Tables[K][number]): Promise<void> {
    return new Promise((resolve) =>
      setTimeout(() => {
        const rows = this.tables[table] as { id: number }[];
        const index = rows.findIndex((r) => r.id === row.id);
        if (index >= 0) rows[index] = row;
        else rows.push(row);
        resolve();
      }, DELAY_MS),
    );
  }
}

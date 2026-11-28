export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  taxRate: number; // percent, e.g. 18
  active: boolean;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  city: string;
}

export type InvoiceStatus = 'paid' | 'partly_paid' | 'unpaid';

export interface InvoiceItem {
  productId: number;
  quantity: number;
  price: number;
  taxRate: number; // percent
}

export interface Invoice {
  id: number;
  number: string;
  clientId: number;
  date: string; // ISO yyyy-mm-dd
  items: InvoiceItem[];
  discountPercent: number;
  paid: number;
}

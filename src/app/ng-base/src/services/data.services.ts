import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { LocalDbService } from '../data/index-db/local-db.service';
import { Client, Invoice, Product } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private db = inject(LocalDbService);

  getAll(): Observable<Product[]> {
    return from(this.db.getAll('products'));
  }
}

@Injectable({ providedIn: 'root' })
export class ClientService {
  private db = inject(LocalDbService);

  getAll(): Observable<Client[]> {
    return from(this.db.getAll('clients'));
  }
}

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private db = inject(LocalDbService);

  getAll(): Observable<Invoice[]> {
    return from(this.db.getAll('invoices'));
  }

  getById(id: number): Observable<Invoice | undefined> {
    return from(this.db.getById('invoices', id));
  }

  save(invoice: Invoice): Observable<void> {
    return from(this.db.put('invoices', invoice));
  }
}

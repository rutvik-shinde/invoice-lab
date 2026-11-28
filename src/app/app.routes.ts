import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    loadComponent: () =>
      import('./ng-components/product/product-list/product-list.component').then((m) => m.ProductListComponent),
  },
  {
    path: 'clients',
    loadComponent: () =>
      import('./ng-components/client/client-list/client-list.component').then((m) => m.ClientListComponent),
  },
  {
    path: 'invoices',
    loadComponent: () =>
      import('./ng-components/sale/invoice-list/invoice-list.component').then((m) => m.InvoiceListComponent),
  },
  {
    path: 'invoices/:id',
    loadComponent: () =>
      import('./ng-components/sale/invoice-edit/invoice-edit.component').then((m) => m.InvoiceEditComponent),
  },
  { path: '**', redirectTo: 'products' },
];

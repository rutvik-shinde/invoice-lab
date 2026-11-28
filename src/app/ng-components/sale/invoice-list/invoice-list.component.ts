import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { forkJoin } from 'rxjs';

import { Client, Invoice, InvoiceStatus } from '../../../ng-base/src/models/models';
import { ClientService, InvoiceService } from '../../../ng-base/src/services/data.services';
import { InvoiceTotalsService } from '../../../ng-base/src/services/invoice-totals.service';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, RouterLink, TranslocoPipe],
  templateUrl: './invoice-list.component.html',
  styleUrl: './invoice-list.component.scss',
})
export class InvoiceListComponent implements OnInit {
  invoices: Invoice[] = [];
  clients: Client[] = [];
  loading = true;

  constructor(
    private invoiceService: InvoiceService,
    private clientService: ClientService,
    public totals: InvoiceTotalsService,
  ) {}

  ngOnInit(): void {
    forkJoin([this.invoiceService.getAll(), this.clientService.getAll()]).subscribe(([invoices, clients]) => {
      this.invoices = invoices;
      this.clients = clients;
      this.loading = false;
    });
  }

  getClientName(clientId: number): string {
    return this.clients.find((c) => c.id === clientId)?.name ?? '-';
  }

  getStatus(invoice: Invoice): InvoiceStatus {
    const total = this.totals.total(invoice);
    if (invoice.paid >= total) return 'paid';
    if (invoice.paid > 0) return 'partly_paid';
    return 'unpaid';
  }
}

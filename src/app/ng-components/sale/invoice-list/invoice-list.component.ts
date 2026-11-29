import { AsyncPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { combineLatest, map } from 'rxjs';

import { Invoice, InvoiceStatus } from '../../../ng-base/src/models/models';
import { ClientService, InvoiceService } from '../../../ng-base/src/services/data.services';
import { InvoiceTotalsService } from '../../../ng-base/src/services/invoice-totals.service';

interface InvoiceRow {
  id: number;
  number: string;
  clientName: string;
  date: string;
  total: number;
  status: InvoiceStatus;
}

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, RouterLink, ScrollingModule, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-list.component.html',
  styleUrl: './invoice-list.component.scss',
})
export class InvoiceListComponent {
  private invoiceService = inject(InvoiceService);
  private clientService = inject(ClientService);
  private totals = inject(InvoiceTotalsService);

  readonly vm$ = combineLatest([this.invoiceService.getAll(), this.clientService.getAll()]).pipe(
    map(([invoices, clients]) => {
      const clientNames = new Map(clients.map((c) => [c.id, c.name]));
      return { rows: invoices.map((invoice) => this.toRow(invoice, clientNames)) };
    }),
  );

  trackById = (_: number, row: { id: number }) => row.id;

  private toRow(invoice: Invoice, clientNames: Map<number, string>): InvoiceRow {
    const total = this.totals.total(invoice);
    return {
      id: invoice.id,
      number: invoice.number,
      clientName: clientNames.get(invoice.clientId) ?? '-',
      date: invoice.date,
      total,
      status: invoice.paid >= total ? 'paid' : invoice.paid > 0 ? 'partly_paid' : 'unpaid',
    };
  }
}

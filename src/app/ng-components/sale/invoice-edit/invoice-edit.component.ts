import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { Invoice, Product } from '../../../ng-base/src/models/models';
import { InvoiceService, ProductService } from '../../../ng-base/src/services/data.services';
import { InvoiceTotalsService } from '../../../ng-base/src/services/invoice-totals.service';

@Component({
  selector: 'app-invoice-edit',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, FormsModule, TranslocoPipe],
  templateUrl: './invoice-edit.component.html',
  styleUrl: './invoice-edit.component.scss',
})
export class InvoiceEditComponent implements OnInit {
  invoice?: Invoice;
  products: Product[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService,
    private productService: ProductService,
    public totals: InvoiceTotalsService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.invoiceService.getById(id).subscribe((invoice) => (this.invoice = invoice));
    this.productService.getAll().subscribe((products) => (this.products = products));
  }

  productName(productId: number): string {
    return this.products.find((p) => p.id === productId)?.name ?? '';
  }

  save(): void {
    if (!this.invoice) return;
    this.invoiceService.save(this.invoice).subscribe(() => this.router.navigate(['/invoices']));
  }

  cancel(): void {
    this.router.navigate(['/invoices']);
  }
}

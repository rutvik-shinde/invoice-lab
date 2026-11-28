import { Injectable } from '@angular/core';
import { Invoice, InvoiceItem } from '../models/models';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Calculates invoice amounts.
 * Business rule: total = sum(price x qty) - discount + tax on the discounted amount.
 */
@Injectable({ providedIn: 'root' })
export class InvoiceTotalsService {
  lineTotal(item: InvoiceItem): number {
    return round2(item.price * item.quantity);
  }

  subtotal(invoice: Invoice): number {
    return invoice.items.reduce((sum, item) => sum + this.lineTotal(item), 0);
  }

  discountAmount(invoice: Invoice): number {
    return round2((this.subtotal(invoice) * invoice.discountPercent) / 100);
  }

  tax(invoice: Invoice): number {
    return invoice.items.reduce((sum, item) => {
      const discountedLine = this.lineTotal(item) * (1 - invoice.discountPercent / 100);
      return sum + round2((discountedLine * item.taxRate) / 100);
    }, 0);
  }

  total(invoice: Invoice): number {
    return round2(this.subtotal(invoice) - this.discountAmount(invoice) + this.tax(invoice));
  }
}

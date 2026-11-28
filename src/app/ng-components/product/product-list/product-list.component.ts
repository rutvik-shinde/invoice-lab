import { AsyncPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { TranslocoPipe } from '@jsverse/transloco';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';

import { Product } from '../../../ng-base/src/models/models';
import { ProductService } from '../../../ng-base/src/services/data.services';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, ReactiveFormsModule, ScrollingModule, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent {
  private productService = inject(ProductService);

  readonly search = new FormControl('', { nonNullable: true });

  private readonly searchTerm$ = this.search.valueChanges.pipe(
    debounceTime(300),
    startWith(''),
    map((text) => text.trim().toLowerCase()),
    distinctUntilChanged(),
  );

  readonly vm$ = combineLatest([this.productService.getAll(), this.searchTerm$]).pipe(
    map(([products, term]) => ({
      filtered: term ? products.filter((p) => p.name.toLowerCase().includes(term)) : products,
      total: products.length,
    })),
  );

  trackById = (_: number, product: Product) => product.id;
}

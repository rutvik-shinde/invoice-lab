import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';

import { ClientService } from '../../../ng-base/src/services/data.services';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.scss',
})
export class ClientListComponent {
  private clientService = inject(ClientService);

  readonly search = new FormControl('', { nonNullable: true });

  private readonly searchTerm$ = this.search.valueChanges.pipe(
    debounceTime(300),
    startWith(''),
    map((text) => text.trim().toLowerCase()),
    distinctUntilChanged(),
  );

  readonly vm$ = combineLatest([this.clientService.getAll(), this.searchTerm$]).pipe(
    map(([clients, term]) => ({
      filtered: term ? clients.filter((c) => c.name.toLowerCase().includes(term)) : clients,
      total: clients.length,
    })),
  );
}

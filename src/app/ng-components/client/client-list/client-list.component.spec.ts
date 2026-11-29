import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Observable, Subject, of } from 'rxjs';

import { Client } from '../../../ng-base/src/models/models';
import { ClientService } from '../../../ng-base/src/services/data.services';
import { ClientListComponent } from './client-list.component';

const en = {
  common: { loading: 'Loading...' },
  client: {
    title: 'Clients',
    search: 'Search by name',
    empty: 'No clients found',
    count: 'Showing {{count}} of {{total}} clients',
    name: 'Name',
    email: 'Email',
    city: 'City',
  },
};

const CLIENTS: Client[] = [
  { id: 1, name: 'Asha Traders', email: 'asha@example.com', city: 'Pune' },
  { id: 2, name: 'Ravi Kumar', email: 'ravi@example.com', city: 'Delhi' },
  { id: 3, name: 'Meera Stores', email: 'meera@example.com', city: 'Mumbai' },
];

describe('ClientListComponent', () => {
  let fixture: ComponentFixture<ClientListComponent>;
  let el: HTMLElement;

  function setup(clients$: Observable<Client[]> = of(CLIENTS)): void {
    TestBed.configureTestingModule({
      imports: [
        ClientListComponent,
        TranslocoTestingModule.forRoot({
          langs: { en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [{ provide: ClientService, useValue: { getAll: () => clients$ } }],
    });
    fixture = TestBed.createComponent(ClientListComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  const rowNames = () => Array.from(el.querySelectorAll('tbody tr td:first-child')).map((td) => td.textContent?.trim());
  const countText = () => el.querySelector('p.muted')?.textContent?.trim();
  const input = () => el.querySelector('input.search') as HTMLInputElement;

  function type(text: string): void {
    fixture.componentInstance.search.setValue(text);
    tick(300);
    fixture.detectChanges();
  }

  it('renders all clients and the total count', () => {
    setup();
    expect(rowNames()).toEqual(['Asha Traders', 'Ravi Kumar', 'Meera Stores']);
    expect(countText()).toBe('Showing 3 of 3 clients');
  });

  it('filters by name', fakeAsync(() => {
    setup();
    type('ravi');
    expect(rowNames()).toEqual(['Ravi Kumar']);
    expect(countText()).toBe('Showing 1 of 3 clients');
  }));

  it('ignores case and surrounding spaces', fakeAsync(() => {
    setup();
    type('  ASHA ');
    expect(rowNames()).toEqual(['Asha Traders']);
  }));

  it('matches anywhere in the name', fakeAsync(() => {
    setup();
    type('stor');
    expect(rowNames()).toEqual(['Meera Stores']);
  }));

  it('debounces input by 300ms', fakeAsync(() => {
    setup();
    fixture.componentInstance.search.setValue('ravi');
    tick(299);
    fixture.detectChanges();
    expect(rowNames().length).toBe(3);

    tick(1);
    fixture.detectChanges();
    expect(rowNames()).toEqual(['Ravi Kumar']);
  }));

  it('shows the empty state when nothing matches', fakeAsync(() => {
    setup();
    type('zzz');
    expect(rowNames().length).toBe(0);
    expect(el.textContent).toContain('No clients found');
    expect(countText()).toBe('Showing 0 of 3 clients');
  }));

  it('restores all rows when the search is cleared', fakeAsync(() => {
    setup();
    type('ravi');
    type('');
    expect(rowNames().length).toBe(3);
    expect(el.textContent).not.toContain('No clients found');
  }));

  it('matches on name only, not email or city', fakeAsync(() => {
    setup();
    type('example.com');
    expect(rowNames().length).toBe(0);
    type('pune');
    expect(rowNames().length).toBe(0);
  }));

  it('renders an accessible search input', () => {
    setup();
    expect(input().type).toBe('search');
    expect(input().getAttribute('aria-label')).toBe('Search by name');
    expect(input().placeholder).toBe('Search by name');
  });

  it('shows loading until clients arrive', () => {
    const clients$ = new Subject<Client[]>();
    setup(clients$);
    expect(el.textContent).toContain('Loading...');
    expect(el.querySelector('table')).toBeNull();

    clients$.next(CLIENTS);
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Loading...');
    expect(rowNames().length).toBe(3);
  });
});

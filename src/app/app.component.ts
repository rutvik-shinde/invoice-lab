import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="nav">
      <a routerLink="/products" routerLinkActive="active">{{ 'nav.products' | transloco }}</a>
      <a routerLink="/clients" routerLinkActive="active">{{ 'nav.clients' | transloco }}</a>
      <a routerLink="/invoices" routerLinkActive="active">{{ 'nav.invoices' | transloco }}</a>
      <span class="spacer"></span>
      <button type="button" (click)="setLang('en')">EN</button>
      <button type="button" (click)="setLang('hi')">HI</button>
    </nav>
    <main class="page">
      <router-outlet />
    </main>
  `,
})
export class AppComponent {
  private transloco = inject(TranslocoService);

  setLang(lang: string): void {
    this.transloco.setActiveLang(lang);
  }
}

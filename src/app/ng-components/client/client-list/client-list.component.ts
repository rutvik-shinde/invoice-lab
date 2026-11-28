import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Client } from '../../../ng-base/src/models/models';
import { ClientService } from '../../../ng-base/src/services/data.services';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [NgFor, NgIf, TranslocoPipe],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.scss',
})
export class ClientListComponent implements OnInit {
  clients: Client[] = [];
  loading = true;

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.clientService.getAll().subscribe((clients) => {
      this.clients = clients;
      this.loading = false;
    });
  }
}

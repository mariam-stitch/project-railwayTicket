import { Component, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from "@angular/router";
import { CardsService } from '../../services/cards-service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  public router = inject(Router)
  private authService = inject(CardsService)

  user: any = null;

  ngOnInit(): void {
    this.loadUser();

    this.router.events.pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.loadUser();
      });
  }

  loadUser() {
    const user = sessionStorage.getItem('user');
    this.user = user ? JSON.parse(user) : null;
  }

  logout() {
    const token = sessionStorage.getItem('access_token');

    this.authService.signOut(token || '').subscribe(() => {
      sessionStorage.clear();
      this.user = null;
      this.router.navigate(['/']);
    });
  }
}

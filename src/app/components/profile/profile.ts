import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardsService } from '../../services/cards-service';
import { catchError, of, tap } from 'rxjs';
import { DatePipe, NgForOf } from "@angular/common";

@Component({
  selector: 'app-profile',
  imports: [FormsModule, ReactiveFormsModule, NgForOf, DatePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private router = inject(Router);
  private authService = inject(CardsService);

  selectedSection = signal('profile');

  profileMessage = signal('');
  profileError = signal('');

  passwordMessage = signal('');
  passwordError = signal('');

  deleteMessage = signal('');
  deleteError = signal('');

  public tickets: any[] = [];

  profileForm = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    age: new FormControl(0, [Validators.required, Validators.min(1)]),
    phone: new FormControl('', Validators.required),
    email: new FormControl({ value: '', disabled: true }),
    address: new FormControl('', Validators.required),
    zipcode: new FormControl('', Validators.required),
    avatar: new FormControl(''),
    gender: new FormControl('MALE'),
  });

  passwordForm = new FormGroup({
    oldPassword: new FormControl('', Validators.required),
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user: any) => {
        this.profileForm.patchValue(user);
      },
      error: (err) => {
        if (err.status === 409) {
          alert('Please verify your email first');
        }
      }
    });


    const ticket = localStorage.getItem('ticket');

    if (ticket) {
      this.tickets = [JSON.parse(ticket)];

    }
  }

  updateInfo() {
    const payload = this.profileForm.getRawValue();

    this.authService.updateUser(payload).pipe(
      tap(() => {
        this.profileMessage.set('წარმატებით განახლდა');

        const user = JSON.parse(sessionStorage.getItem('user') || '{}');

        sessionStorage.setItem('user', JSON.stringify({
          ...user,
          firstName: payload.firstName
        }));
      }),
      catchError(() => {
        this.profileError.set('განახლება ვერ მოხერხდა');
        return of(null);
      })
    ).subscribe();
  }

  updatePassword() {
    this.passwordMessage.set('');
    this.passwordError.set('');

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const payload = this.passwordForm.value;

    this.authService.changePassword(payload).pipe(
      tap(() => {
        this.passwordMessage.set('წარმატებით განახლდა');
        this.passwordForm.reset();
      }),
      catchError((err) => {
        this.passwordError.set(
          err.status === 409
            ? 'ძველი პაროლი არასწორია'
            : 'განახლება ვერ მოხერხდა'
        );
        return of(null);
      })
    ).subscribe();
  }

  logout() {
    const token = sessionStorage.getItem('access_token');

    this.authService.signOut(token || '').subscribe(() => {
      sessionStorage.clear();
      this.router.navigate(['/']);
    });
  }

  deleteUser() {
    this.deleteMessage.set('');
    this.deleteError.set('');

    this.authService.deleteAccount().pipe(
      tap(() => {
        sessionStorage.clear();
        this.router.navigate(['/register']);

        this.deleteMessage.set('Account deleted successfully');
      }),
      catchError((err) => {
        if (err.status === 409) {
          this.deleteError.set('Please verify your email first');
        } else {
          this.deleteError.set('Delete failed');
        }
        return of(null);
      })
    ).subscribe();
  }

  openTicket(ticket: any) {
    localStorage.setItem('ticket', JSON.stringify(ticket));

    this.router.navigate(['/ticket']);
  }
}
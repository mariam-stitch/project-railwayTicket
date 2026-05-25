import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterModule } from "@angular/router";
import { CardsService } from '../../services/cards-service';
import { catchError, switchMap, tap, of } from 'rxjs';

@Component({
  selector: 'app-register',
  imports: [FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private router = inject(Router);
  private authService = inject(CardsService);
  private cdr = inject(ChangeDetectorRef)

  submitted = false;

  errorMessage = '';

  public RegisterFormInfo: FormGroup = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    age: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    address: new FormControl('', Validators.required),
    phone: new FormControl('', Validators.required),
    zipcode: new FormControl('', Validators.required),
    avatar: new FormControl('https://goo.su/m69vH'),
    gender: new FormControl('MALE'),
  });

  register() {
    this.submitted = true;
    this.RegisterFormInfo.markAllAsTouched();

    if (this.RegisterFormInfo.invalid) return;

    this.errorMessage = '';

    const email = this.RegisterFormInfo.value.email;

    this.authService.signUp(this.RegisterFormInfo.value).pipe(
      switchMap(() => this.authService.verifyEmail(email)),

      tap(() => {
        this.router.navigate(['login']);
      }),
      catchError((err) => {
        console.error(err);
        this.errorMessage = 'რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.';
        this.cdr.detectChanges();
        return of(null);
      })
    ).subscribe();
  }
}
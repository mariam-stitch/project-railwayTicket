import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CardsService } from '../../services/cards-service';
import Swal from 'sweetalert2';
import { catchError, of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private authService = inject(CardsService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  showModal = false;

  recoveryEmail = "";
  recoveryError = "";

  loginError = '';

  public loginFormInfo: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  })

  login() {
    this.loginError = '';

    this.authService.signIn(this.loginFormInfo.value).pipe(
      switchMap((data: any) => {
        sessionStorage.setItem('access_token', data.access_token);
        sessionStorage.setItem('refresh_token', data.refresh_token);

        return this.authService.getCurrentUser();
      }),
      catchError((err) => {
        this.loginError = 'ელფოსტა ან პაროლი არასწორია';

        this.cdr.detectChanges();

        return of(null);
      }),
    ).subscribe((user: any) => {
      if (!user) return;

      const User = {
        firstName: user.firstName,
        email: user.email,
        phoneNumber: user.phone
      };

      sessionStorage.setItem('user', JSON.stringify(User));

      const redirect = this.route.snapshot.queryParamMap.get('redirect');

      if (redirect) {
        this.router.navigate([redirect], {
          queryParamsHandling: 'merge'
        });
      } else {
        this.router.navigate(['profile']);
      }
    });
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  recoverPassword() {
    this.recoveryError = '';

    if (!this.recoveryEmail) {
      this.recoveryError = 'შეიყვანეთ ელფოსტა';
      return;
    }

    if (!this.recoveryEmail.includes('@')) {
      this.recoveryError = 'სწორად შეავსეთ';
      return;
    }

    this.authService.recoveryPassword(this.recoveryEmail).pipe(
      tap(() => {
        this.recoveryEmail = '';
      }),
      catchError((err) => {
        console.log(err);
        this.recoveryError = 'აღდგენა ვერ მოხერხდა';
        this.cdr.detectChanges();
        return of(null);
      })
    ).subscribe((res) => {
      if (!res) return;

      Swal.fire({
        icon: 'success',
        title: 'გაგზავნილია!',
        text: 'აღდგენის ლინკი გაიგზავნა ელფოსტაზე',
        confirmButtonText: 'OK',
        confirmButtonColor: '#42b72a',
        background: '#fff',
        color: '#333',
      });

      this.closeModal();
    });
  }
}

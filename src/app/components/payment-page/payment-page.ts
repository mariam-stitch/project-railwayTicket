import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentFormatDirective } from '../../directives/payment-format-directive';

@Component({
  selector: 'app-payment-page',
  imports: [ReactiveFormsModule, PaymentFormatDirective],
  templateUrl: './payment-page.html',
  styleUrl: './payment-page.css',
})
export class PaymentPage implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  total: number = 0;

  seats: number[] = [];

  showError = false;

  paymentForm = new FormGroup({
    cardNumber: new FormControl('', [
      Validators.required,
      Validators.pattern('^([0-9]{4} ){3}[0-9]{4}$')
    ]),

    expiry: new FormControl('', [
      Validators.required,
      Validators.pattern('^(0[1-9]|1[0-2])\\/([0-9]{2})$')
    ]),

    cvv: new FormControl('', [
      Validators.required,
      Validators.pattern('^[0-9]{3}$')
    ]),

    cardHolder: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.pattern('^[a-zA-Z\\s]+$')
    ]),
  });

  ngOnInit() {
    const savedTotal = localStorage.getItem("total");
    this.total = savedTotal ? JSON.parse(savedTotal) : 0;
  }

  pay() {
    if (this.paymentForm.invalid) {
      this.showError = true;
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.showError = false;

    const paymentInfo = this.paymentForm.value;

    localStorage.setItem("payment", JSON.stringify(paymentInfo));

    this.router.navigate(['/ticket'], {
      queryParamsHandling: 'merge'
    });
  }
}

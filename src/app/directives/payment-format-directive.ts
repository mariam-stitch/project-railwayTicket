import { Directive, HostListener, Input } from '@angular/core';
import { NgControl } from '@angular/forms';

export type FormatType =
  | 'cardNumber'
  | 'expiry'
  | 'cvv'
  | 'cardHolder'

@Directive({
  selector: '[appPaymentFormatDirective]',
})
export class PaymentFormatDirective {
  @Input() formatType: FormatType = 'cardNumber';

  constructor(private control: NgControl) { }

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;

    let value = input.value;

    switch (this.formatType) {
      case 'cardNumber':
        value = value.replace(/\D/g, '');
        value = value.substring(0, 16);
        value = value.replace(/(.{4})/g, '$1 ').trim();
        break;

      case 'expiry':
        value = value.replace(/\D/g, '');
        value = value.substring(0, 4);

        if (value.length >= 3) {
          value = value.substring(0, 2) + '/' + value.substring(2);
        }
        break;

      case 'cvv':
        value = value.replace(/\D/g, '');
        value = value.substring(0, 3);
        break;

      case 'cardHolder':
        value = value.replace(/[^a-zA-Z\s]/g, '');
        break;
    }

    this.control.control?.setValue(value, { emitEvent: false });
  }
}
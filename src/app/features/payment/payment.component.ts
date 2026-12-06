
import { Component, Input, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

export interface BookingPaymentData {
  propertyTitle: string;
  propertyLocation: string;
  propertyImage: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  propertyPrice: number;
  reservationAmount: number;
  serviceFee: number;
  currency: string;
}

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CurrencyPipe
  ],
  templateUrl: './payment.component.html'
})
export class PaymentComponent {

  private readonly fb = inject(FormBuilder);

  // Replace these sample values with actual booking data.
  @Input() bookingData: BookingPaymentData = {
    propertyTitle: 'Modern Luxury Apartment',
    propertyLocation: 'New Cairo, Egypt',
    propertyImage: '',
    propertyType: 'Apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 180,
    propertyPrice: 185000,
    reservationAmount: 2500,
    serviceFee: 75,
    currency: 'USD'
  };

  paymentMethod: 'card' | 'bank' = 'card';

  paymentNotice = '';

  submitted = false;

  get totalAmount(): number {
    return (
      this.bookingData.reservationAmount +
      this.bookingData.serviceFee
    );
  }

  paymentForm = this.fb.group({
    cardholderName: [
      '',
      [Validators.required, Validators.minLength(3)]
    ],

    cardNumber: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9 ]{13,19}$/)
      ]
    ],

    expiryDate: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)
      ]
    ],

    cvv: [
      '',
      [
        Validators.required,
        Validators.pattern(/^\d{3,4}$/)
      ]
    ],

    email: [
      '',
      [Validators.required, Validators.email]
    ],

    agreeToTerms: [
      false,
      Validators.requiredTrue
    ]
  });

  selectPaymentMethod(method: 'card' | 'bank'): void {
    this.paymentMethod = method;
    this.paymentNotice = '';
  }

  get f() {
    return this.paymentForm.controls;
  }

  submitPayment(): void {
    this.submitted = true;
    this.paymentNotice = '';

    if (this.paymentMethod === 'card') {
      this.paymentForm.markAllAsTouched();

      if (this.paymentForm.invalid) {
        this.paymentNotice = 'Please complete all required fields correctly.';
        return;
      }
    }

    if (this.paymentMethod === 'bank') {
      this.paymentNotice =
        'Bank transfer payment integration is not configured yet.';
      return;
    }

    // No payment gateway is connected yet.
    // Never report payment success without provider confirmation.
    this.paymentNotice =
      'Your information is valid. Connect a secure payment gateway to complete the transaction.';
  }

}

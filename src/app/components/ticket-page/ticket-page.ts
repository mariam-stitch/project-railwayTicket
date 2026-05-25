import { Component, inject, OnInit } from '@angular/core';
import { DatePipe, NgForOf } from "@angular/common";
import { TrainService } from '../../services/train-service';
import { Router } from '@angular/router';
import { catchError, finalize, of, tap } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-ticket-page',
  imports: [NgForOf, DatePipe],
  templateUrl: './ticket-page.html',
  styleUrl: './ticket-page.css',
})
export class TicketPage implements OnInit {
  private trainService = inject(TrainService);
  private router = inject(Router);

  public train: any;
  public contact: any;
  public total: number = 0;

  public passengers: any[] = [];
  public ticketId!: string;
  public date!: string;

  public payment: any;

  ngOnInit() {
    const ticket = localStorage.getItem("ticket");
    const payment = localStorage.getItem("payment");

    if (ticket) {
      const parsed = JSON.parse(ticket);

      this.train = parsed.train;

      this.contact = {
        email: parsed.email,
        phoneNumber: parsed.phone
      };

      this.total = parsed.ticketPrice;

      this.passengers = parsed.persons;
      this.ticketId = parsed.id;
      this.date = parsed.date;
    }

    if (payment) {
      this.payment = JSON.parse(payment);
    }
  }

  cancelTicket() {
    this.trainService.cancelTicket(this.ticketId).pipe(
      tap((res: string) => {
        console.log(res);

        Swal.fire({
          icon: 'success',
          title: 'წარმატებით გაუქმდა',
          confirmButtonText: 'OK',
          confirmButtonColor: '#3b82f6'
        });

        localStorage.removeItem("ticket");

        this.router.navigate(['/']);
      }),
      catchError((err) => {
        console.error(err);
        alert("შეცდომა გაუქმებისას");
        return of(null);
      }),
      finalize(() => {
        console.log("request დასრულდა");
      })
    ).subscribe();
  }

  printTicket() {
    window.print();
  }
}

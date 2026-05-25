import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TrainService } from '../../services/train-service';
import { Router } from '@angular/router';
import { catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-check-ticket',
  imports: [ReactiveFormsModule],
  templateUrl: './check-ticket.html',
  styleUrl: './check-ticket.css',
})
export class CheckTicket {
  private service = inject(TrainService);
  private router = inject(Router);

  errorMessage: string | null = null;

  checkForm = new FormGroup({
    ticketId: new FormControl('')
  });

  checkTicket() {
    const id = this.checkForm.value.ticketId;

    if (!id) {
      alert("შეიყვანე ბილეთის ნომერი");
      return;
    }

    this.service.checkTicketStatus(id).pipe(
      tap((res) => {
        this.errorMessage = null;

        console.log(res);
        sessionStorage.setItem("ticketData", JSON.stringify(res));
        this.router.navigate(['/ticket']);
      }),
      catchError((err) => {
        this.errorMessage = "ასეთი ბილეთი არ არსებობს";
        return of(null);
      })
    ).subscribe();
  }
}
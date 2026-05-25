import { Component, inject, OnDestroy, OnInit, Type } from '@angular/core';
import { TrainService } from '../../services/train-service';
import { Trains } from '../../models/train.interface';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, of, Subject, takeUntil, tap } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { PassengerInfo } from '../passenger-info/passenger-info';

@Component({
  selector: 'app-passenger-data',
  imports: [FormsModule, ReactiveFormsModule, PassengerInfo],
  templateUrl: './passenger-data.html',
  styleUrl: './passenger-data.css',
})
export class PassengerData implements OnInit, OnDestroy {
  private trainService = inject(TrainService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  public train!: Trains;

  public passengersCount: number = 1;
  public passengers: any[] = [];

  public wagons: any[] = [];
  public selectedVagon: any = null;

  public selectedPassengerIndex: number | null = null;

  public errorMessage: string = "";
  submitted = false;

  public isWagonOpen = false;
  public isSeatOpen = false;
  public hasError = false;

  private destroyed$ = new Subject<void>();

  ngOnInit(): void {
    const user = JSON.parse(sessionStorage.getItem('user') || 'null');

    if (user) {
      this.formInfo.patchValue({
        email: user.email || '',
        phoneNumber: user.phoneNumber || ''
      });
    }

    this.route.queryParams.subscribe(params => {

      console.log(params);

      this.passengersCount = Number(params['passengers']) || 1;

      this.passengers = Array.from(
        { length: this.passengersCount },
        () => ({
          firstName: "",
          lastName: "",
          personalId: "",
          seat: null
        })
      );

    });

    this.train = this.trainService.selectedTrain || JSON.parse(localStorage.getItem("train") || "null");

    localStorage.setItem("train", JSON.stringify(this.train));

    this.trainService.wagons()
      .pipe(
        takeUntil(this.destroyed$),
        tap(res => {
          this.wagons = res;
        }),
        catchError(() => {
          this.hasError = true;
          return of([]);
        })
      )
      .subscribe();
  }

  getTotal() {
    return this.passengers
      .filter(p => p.seat)
      .reduce((sum, p) => sum + p.seat.price, 0);
  }

  public formInfo: FormGroup = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    phoneNumber: new FormControl('', [
      Validators.required,
      Validators.pattern('^[0-9]{9}$')
    ]),
  });

  register() {
    this.submitted = true;

    const email = this.formInfo.value.email;
    const phone = this.formInfo.value.phoneNumber;

    const hasInvalidPassenger = this.passengers.some(p =>
      !p.firstName ||
      !p.lastName ||
      !p.personalId ||
      String(p.personalId).length !== 11 ||
      isNaN(Number(p.personalId)) ||
      !p.seat
    );

    if (!email || !phone || hasInvalidPassenger) {
      this.errorMessage = "გთხოვთ შეავსოთ ყველა ველი";
      return;
    }

    this.errorMessage = "";

    const requestData = {
      trainId: this.train.id,
      date: new Date().toISOString(),
      email: this.formInfo.value.email,
      phoneNumber: this.formInfo.value.phoneNumber,
      people: this.passengers.map((p: any) => ({
        seatId: p.seat.seatId,
        name: p.firstName,
        surname: p.lastName,
        idNumber: p.personalId,
        status: "BOOKED",
        payoutCompleted: false
      }))
    };

    this.trainService.registerTicket(requestData)
      .pipe(
        takeUntil(this.destroyed$),
        tap((res: string) => {
          console.log(res);

          const ticketId = res.split("ბილეთის ნომერია:")[1].trim();

          const seats = this.passengers
            .map(p => p.seat?.seatId)
            .filter(Boolean)
            .join(',');

          const ticketData = {
            id: ticketId,
            train: this.train,
            email: this.formInfo.value.email,
            phone: this.formInfo.value.phoneNumber,
            date: new Date().toISOString(),
            ticketPrice: this.getTotal(),
            persons: this.passengers
          };

          localStorage.setItem("ticket", JSON.stringify(ticketData));
          localStorage.setItem("total", JSON.stringify(this.getTotal()));

          this.router.navigate(['/payment'], {
            queryParams: {
              seats: seats
            },
            queryParamsHandling: 'merge'
          });
        }),
      ).subscribe();
  }

  openPopup(index: number) {
    this.selectedPassengerIndex = index;
    this.isWagonOpen = true;
  }

  closePopup() {
    this.isWagonOpen = false;
    this.isSeatOpen = false;
  }

  backWagons() {
    this.isSeatOpen = false;
    this.isWagonOpen = true;
  }

  selectWagon(wagon: any) {
    this.isWagonOpen = false;
    this.isSeatOpen = true;

    this.selectedVagon = this.wagons.find(w => w.id == wagon);
  }

  selectSeat(seat: any) {
    if (seat.isOccupied) return;
    if (this.isSeatTaken(seat)) return;

    if (this.selectedPassengerIndex != null) {
      this.passengers[this.selectedPassengerIndex].seat = {
        ...seat,
        wagonName: this.selectedVagon?.name
      };

      this.closePopup();
    }
  }

  isSeatTaken = (seat: any): boolean => {
    return this.passengers.some(p => p.seat?.seatId == seat.seatId);
  }

  isSelectedSeat = (seat: any): boolean => {
    if (this.selectedPassengerIndex == null) {
      return false;
    }

    const passenger = this.passengers[this.selectedPassengerIndex];

    if (passenger.seat == null) {
      return false;
    }

    return passenger.seat.seatId == seat.seatId;
  }

  removeSeat(index: number) {
    this.passengers[index].seat = null;
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}

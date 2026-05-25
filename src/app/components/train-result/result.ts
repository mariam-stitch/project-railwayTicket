import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { TrainService } from '../../services/train-service';
import { Trains } from '../../models/train.interface';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-result',
  templateUrl: './result.html',
  styleUrl: './result.css',
})
export class Result implements OnInit {
  private trainService = inject(TrainService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  public trains: Trains[] = [];
  public noResults: boolean = false;

  public errorMessage: string = "";

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const from = params['from'];
      const to = params['to'];
      const date = params['date'];

      if (from && to && date) {
        this.trainService.getDeparture(from, to, date)
          .subscribe(res => {
            this.trains = res[0]?.trains || [];
            this.noResults = this.trains.length == 0;
            this.cdr.detectChanges();
          });
      } else {
        this.trains = this.trainService.searchedTrains;
        this.noResults = this.trainService.noResults;
        this.errorMessage = this.trainService.errorMessage;
      }
    });
  }

  book(train: Trains) {
    this.trainService.selectedTrain = train;

    const user = sessionStorage.getItem('user');

    const bookingQueryParams = {
      trainId: train.id,
      trainNumber: train.number,
      departure: train.departure,
      arrive: train.arrive,
      trainName: train.name,
      from: train.from,
      to: train.to
    };

    if (user) {
      this.router.navigate(['/booking'], {
        queryParams: bookingQueryParams,
        queryParamsHandling: 'merge'
      });
    } else {
      this.router.navigate(['/login'], {
        queryParams: {
          ...bookingQueryParams,
          redirect: '/booking'
        },
        queryParamsHandling: 'merge'
      });
    }
  }
}
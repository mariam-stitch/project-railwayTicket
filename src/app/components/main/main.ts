import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { TrainService } from '../../services/train-service';
import { FormsModule } from '@angular/forms';
import { catchError, map, of, Subject, takeUntil, tap } from 'rxjs';
import { Router } from '@angular/router';
import { NgIf, NgForOf, NgClass } from "@angular/common";
import { AiService } from '../../services/ai-service';
import { Trains } from '../../models/train.interface';
 
@Component({
  selector: 'app-main',
  imports: [FormsModule, NgIf, NgForOf, NgClass],
  templateUrl: './main.html',
  styleUrl: './main.css',
})
export class Main implements OnInit, OnDestroy {
  private trainService = inject(TrainService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
 
  private aiService = inject(AiService);
 
  public from: string = "";
  public to: string = "";
  public date: string = "";
 
  public passengers: number = 1;
 
  public uniqueFromCities: string[] = [];
  public uniqueToCities: string[] = [];
 
  public noResults: boolean = false;
  public hasError: boolean = false;
 
  public today: string = "";
 
  private destroyed$ = new Subject<void>();
 
  public isOpen = false;
  public message = '';
  public isTyping = false;
 
  public messages: {
    text: string;
    sender: 'ai' | 'user';
  }[] = [
      {
        text: 'გამარჯობა! რით შემიძლია დაგეხმაროთ?',
        sender: 'ai'
      }
    ];
 
  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }
 
  sendMessage() {
  if (!this.message.trim()) return;
 
  const userMessage = this.message.trim();
  this.messages.push({ text: userMessage, sender: 'user' });
  this.message = '';
  this.isTyping = true;
 
  const aiMsgIndex = this.messages.push({ text: '', sender: 'ai' }) - 1;
  const filteredTrains = this.filterTrains(userMessage);
 
  this.aiService.askTrain(userMessage, filteredTrains)
    .pipe(takeUntil(this.destroyed$))
    .subscribe({
      next: (partialText) => {
        this.messages[aiMsgIndex].text = partialText;
        this.isTyping = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.messages[aiMsgIndex].text = 'დაფიქსირდა შეცდომა';
        this.isTyping = false;
      }
    });
}
 
  private filterTrains(query: string): Trains[] {
    const q = query.toLowerCase();
    return this.trainService.allTrains.filter(t => {
      const from = t.from.toLowerCase();
      const to = t.to.toLowerCase();
      const number = t.number.toString();
      const route1 = `${from}-${to}`;
      const route2 = `${to}-${from}`;
 
      return (
        q.includes(from) ||
        q.includes(to) ||
        q.includes(number) ||
        q.includes(route1) ||
        q.includes(route2) ||
        (q.includes('დილით') && t.departure < '12:00') ||
        (q.includes('საღამოს') && t.departure >= '17:00')
      );
    });
  }
 
  ngOnInit(): void {
    this.today = new Date().toLocaleDateString('en-CA');
 
    this.trainService.getTrain()
      .pipe(
        takeUntil(this.destroyed$),
        tap((data) => {
          this.uniqueFromCities = [...new Set(data.map(t => t.source))];
          this.uniqueToCities = [...new Set(data.map(t => t.destination))];
 
          this.trainService.allTrains = data.flatMap(t => t.trains || []);
 
          this.cdr.detectChanges();
        }),
        catchError(() => {
          this.hasError = true;
          return of([])
        })
      )
      .subscribe()
  }
 
  formatDate(date: string): string {
    const days = [
      'კვირა',
      'ორშაბათი',
      'სამშაბათი',
      'ოთხშაბათი',
      'ხუთშაბათი',
      'პარასკევი',
      'შაბათი'
    ];
 
    const dayIndex = new Date(date).getDay();
 
    return days[dayIndex];
  }
 
  public search() {
    if (!this.from || !this.to || !this.date) {
      alert("შეავსეთ ყველა ველი");
      return;
    }
 
    if (this.from == this.to) {
 
      this.trainService.errorMessage =
        "ქალაქები არ უნდა ემთხვეოდეს";
 
      this.router.navigate(['/results']);
 
      return;
    }
 
    this.trainService.errorMessage = "";
 
    const formatDate = this.date;
 
    this.trainService
      .getDeparture(this.from, this.to, formatDate)
      .pipe(
        map(res => res[0].trains || []),
        tap(trains => {
          this.trainService.searchedTrains = trains;
          this.trainService.noResults = trains.length == 0;
 
          this.trainService.passengersCount = this.passengers;
        }),
        catchError(() => {
          this.trainService.noResults = true;
          return of([]);
        })
      )
      .subscribe(() => {
        this.router.navigate(['/results'], {
          queryParams: {
            from: this.from,
            to: this.to,
            date: this.date,
            passengers: this.passengers
          }
        });
      });
  }
 
  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Departures, Trains, Vagons } from '../models/train.interface';

@Injectable({
  providedIn: 'root',
})
export class TrainService {
  private http = inject(HttpClient);

  public searchedTrains: Trains[] = [];
  public noResults: boolean = false;
  public errorMessage: string = "";
  public selectedTrain!: Trains;
  public passengersCount: number = 1;
  public allTrains: Trains[] = [];

  public getTrain(): Observable<Departures[]> {
    return this.http.get<Departures[]>("https://railway.stepprojects.ge/api/departures");
  }

  public getDeparture(from:string, to:string, date:string): Observable<Departures[]>{
    return this.http.get<Departures[]>(`https://railway.stepprojects.ge/api/getdeparture?from=${from}&to=${to}&date=${date}`);
  }

  public wagons(): Observable<Vagons[]> {
    return this.http.get<Vagons[]>("https://railway.stepprojects.ge/api/vagons");
  }

  public getWagon(id:number): Observable<Vagons[]> {
    return this.http.get<Vagons[]>(`https://railway.stepprojects.ge/api/getvagon/${id}`);
  }

  public registerTicket(info:any) {
    return this.http.post("https://railway.stepprojects.ge/api/tickets/register", info,
      {
        responseType: 'text'
      }
    );
  }

  public checkTicketStatus(id:string): Observable<any[]> {
    return this.http.get<any[]>(`https://railway.stepprojects.ge/api/tickets/checkstatus/${id}`);
  }

  public cancelTicket(ticketId: string) {
    return this.http.delete(`https://railway.stepprojects.ge/api/tickets/cancel/${ticketId}`,
      { 
        responseType: 'text' 
      }
    );
  }
}
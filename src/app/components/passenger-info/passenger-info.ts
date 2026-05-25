import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from "@angular/common";

@Component({
  selector: 'app-passenger-info',
  imports: [NgClass],
  templateUrl: './passenger-info.html',
  styleUrl: './passenger-info.css',
})
export class PassengerInfo {
  @Input() isWagonOpen!: boolean;
  @Input() isSeatOpen!: boolean;
  @Input() selectedVagon: any;

  @Input() isSelectedSeat!: (seat:any) => boolean;
  @Input() isSeatTaken!: (seat:any) => boolean;

  @Output() close = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();

  @Output() wagonSelect = new EventEmitter<number>();
  @Output() seatSelect = new EventEmitter<any>();

  getLeftSeats = () => {
    return this.selectedVagon?.seats?.filter((s: any) =>
      s.number.endsWith("A") || s.number.endsWith("B")
    );
  }

  getRightSeats = () => {
    return this.selectedVagon?.seats?.filter((s: any) =>
      s.number.endsWith("C") || s.number.endsWith("D")
    );
  }
}

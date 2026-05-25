import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PassengerData } from './passenger-data';

describe('PassengerData', () => {
  let component: PassengerData;
  let fixture: ComponentFixture<PassengerData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PassengerData],
    }).compileComponents();

    fixture = TestBed.createComponent(PassengerData);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

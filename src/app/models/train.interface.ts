export interface Departures {
    id: number,
    source: string,
    destination: string,
    date: string,
    trains: Trains[]
}

export interface Trains {
    id: number;
    number: number;
    name: string;
    date: string;
    from: string;
    to: string;
    departure: string;
    arrive: string;
    departureId: number;
    vagons: Vagons[];
}

export interface Vagons {
    id: number;
    trainId: number;
    trainNumber: number;
    name: string;
    seats: Seats[];
}

export interface Seats {
    seatId: string,
    number: string,
    price: number,
    isOccupied: boolean,
    vagonId: number
}
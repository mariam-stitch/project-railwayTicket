import { Routes } from '@angular/router';
import { Main } from './components/main/main';
import { Result } from './components/train-result/result';
import { ErrorPage } from './components/error-page/error-page';
import { PaymentPage } from './components/payment-page/payment-page';
import { TicketPage } from './components/ticket-page/ticket-page';
import { CheckTicket } from './components/check-ticket/check-ticket';
import { PassengerData } from './components/passenger-data/passenger-data';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Profile } from './components/profile/profile';

export const routes: Routes = [
    {
        path : "",
        component : Main
    }, 
    {
        path : "login",
        component : Login
    },
    {
        path : "register",
        component : Register
    },
    {
        path : "profile",
        component : Profile
    },
    {
        path : "results",
        component : Result
    },
    {
        path : "booking",
        component : PassengerData
    },
    {
        path : "payment",
        component : PaymentPage
    },
    {
        path : "ticket",
        component : TicketPage
    },
    {
        path : "check",
        component : CheckTicket
    },
    {
        path : "**",
        component : ErrorPage
    }
];

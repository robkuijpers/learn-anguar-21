import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'bootstrap',
        loadComponent: () => import('../pages/bootstrap/bootstrap').then(m => m.BootstrapPage)
    },
    {
        path: 'signal-form',
        loadComponent: () => import('../pages/signal-form/signal-form').then(m => m.SignalFormPage)
    }
];

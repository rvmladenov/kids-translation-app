import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guards';
import { leaveGuard } from './core/leave.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Вход · Думичко',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        title: 'Думичко',
        loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
      },
      {
        path: 'translate',
        title: 'Превод · Думичко',
        loadComponent: () => import('./pages/translate/translate').then((m) => m.TranslatePage),
      },
      {
        path: 'exam',
        title: 'Изпит · Думичко',
        canDeactivate: [leaveGuard],
        loadComponent: () => import('./pages/word-exam/word-exam').then((m) => m.WordExamPage),
      },
      {
        path: 'exam/results',
        title: 'Резултат · Думичко',
        loadComponent: () => import('./pages/results/results').then((m) => m.ResultsPage),
      },
      {
        path: 'flashcards',
        title: 'Карти · Думичко',
        loadComponent: () => import('./pages/flashcards/flashcards').then((m) => m.FlashcardsPage),
      },
      {
        path: 'picture-quiz',
        title: 'Картинки · Думичко',
        loadComponent: () =>
          import('./pages/picture-quiz/picture-quiz').then((m) => m.PictureQuizPage),
      },
      {
        path: 'progress',
        title: 'Награди · Думичко',
        loadComponent: () => import('./pages/progress/progress').then((m) => m.ProgressPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

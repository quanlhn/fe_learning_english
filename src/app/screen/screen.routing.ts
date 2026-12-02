import { Routes } from '@angular/router';
import { ScreenComponent } from './screen.component';
import { AuthGuard } from '../core/guards/auth.guard';
import { AdminGuard } from '../core/guards/admin.guard';
const unsavedAdmin = (component: { canLeave(): boolean }) => component.canLeave();
export const ScreenRouting: Routes = [{
        path: '', component: ScreenComponent, children: [
            { path: 'admin/questions', canActivate: [AdminGuard], loadComponent: () => import('./admin/questions.component').then(m => m.AdminQuestionsComponent) },
            { path: 'admin/questions/new', canActivate: [AdminGuard], canDeactivate: [unsavedAdmin], loadComponent: () => import('./admin/question-editor.component').then(m => m.AdminQuestionEditorComponent) },
            { path: 'admin/questions/:id', canActivate: [AdminGuard], canDeactivate: [unsavedAdmin], loadComponent: () => import('./admin/question-editor.component').then(m => m.AdminQuestionEditorComponent) },
            { path: 'admin/lessons', canActivate: [AdminGuard], canDeactivate: [unsavedAdmin], loadComponent: () => import('./admin/lessons.component').then(m => m.AdminLessonsComponent) },
            { path: 'admin/accounts', canActivate: [AdminGuard], loadComponent: () => import('./admin/accounts.component').then(m => m.AdminAccountsComponent) },
            { path: 'setup', canActivate: [AuthGuard], loadComponent: () => import('./profile/preferences.component').then(m => m.PreferencesComponent), data: { setup: true } },
            { path: 'today', canActivate: [AuthGuard], loadComponent: () => import('./today/today.component').then(m => m.TodayComponent) },
            { path: 'dashboard', redirectTo: 'today', pathMatch: 'full' },
            { path: 'learn', canActivate: [AuthGuard], loadComponent: () => import('./learn/catalog.component').then(m => m.CatalogComponent) },
            { path: 'learn/lessons/:lessonId', canActivate: [AuthGuard], loadComponent: () => import('./learn/lesson.component').then(m => m.LessonComponent) },
            { path: 'learn/attempts/:id', canActivate: [AuthGuard], loadComponent: () => import('./practice/practice.component').then(m => m.PracticeComponent), data: { review: false } },
            { path: 'learn/attempts/:id/result', canActivate: [AuthGuard], loadComponent: () => import('./practice/result.component').then(m => m.ResultComponent), data: { review: false } },
            { path: 'review', canActivate: [AuthGuard], loadComponent: () => import('./review/review.component').then(m => m.ReviewComponent) },
            { path: 'review/items/:id/history', canActivate: [AuthGuard], loadComponent: () => import('./review/item-history.component').then(m => m.ItemHistoryComponent) },
            { path: 'review/sessions/:id', canActivate: [AuthGuard], loadComponent: () => import('./practice/practice.component').then(m => m.PracticeComponent), data: { review: true } },
            { path: 'review/sessions/:id/result', canActivate: [AuthGuard], loadComponent: () => import('./practice/result.component').then(m => m.ResultComponent), data: { review: true } },
            { path: 'play', canActivate: [AuthGuard], loadComponent: () => import('./play/play.component').then(m => m.PlayComponent) },
            { path: 'play/rooms/:id', canActivate: [AuthGuard], loadComponent: () => import('./play/room.component').then(m => m.RoomComponent) },
            { path: 'play/rooms/:id/result', canActivate: [AuthGuard], loadComponent: () => import('./play/match-result.component').then(m => m.MatchResultComponent) },
            { path: 'profile', canActivate: [AuthGuard], loadComponent: () => import('./profile/preferences.component').then(m => m.PreferencesComponent), data: { setup: false } },
            { path: 'profile/history', canActivate: [AuthGuard], loadComponent: () => import('./profile/history.component').then(m => m.HistoryComponent) },
            { path: 'profile/recordings', canActivate: [AuthGuard], loadComponent: () => import('./profile/recordings.component').then(m => m.RecordingsComponent) },
            { path: 'profile/telegram', canActivate: [AuthGuard], loadComponent: () => import('./telegram/telegram.component').then(m => m.TelegramComponent) },
            { path: 'profile/telegram/deliveries/:id', canActivate: [AuthGuard], loadComponent: () => import('./telegram/delivery.component').then(m => m.DeliveryComponent) },
        ],
    }];

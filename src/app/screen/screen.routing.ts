import { Routes } from '@angular/router';
import { ScreenComponent } from './screen.component';
import { AuthGuard } from '../core/guards/auth.guard';
import { AdminGuard } from '../core/guards/admin.guard';
const unsaved = (component: { canLeave(): boolean }) => component.canLeave();
export const ScreenRouting: Routes = [{
        path: '', component: ScreenComponent, children: [
            { path: 'admin/questions', title: 'Câu hỏi', canActivate: [AdminGuard], loadComponent: () => import('./admin/questions.component').then(m => m.AdminQuestionsComponent) },
            { path: 'admin/questions/new', title: 'Tạo câu hỏi', canActivate: [AdminGuard], canDeactivate: [unsaved], loadComponent: () => import('./admin/question-editor.component').then(m => m.AdminQuestionEditorComponent) },
            { path: 'admin/questions/:id', title: 'Sửa câu hỏi', canActivate: [AdminGuard], canDeactivate: [unsaved], loadComponent: () => import('./admin/question-editor.component').then(m => m.AdminQuestionEditorComponent) },
            { path: 'admin/lessons', title: 'Bài học (quản trị)', canActivate: [AdminGuard], canDeactivate: [unsaved], loadComponent: () => import('./admin/lessons.component').then(m => m.AdminLessonsComponent) },
            { path: 'admin/sources', title: 'Nguồn đã dùng', canActivate: [AdminGuard], loadComponent: () => import('./admin/sources.component').then(m => m.AdminSourcesComponent) },
            { path: 'admin/accounts', title: 'Tài khoản quản trị', canActivate: [AdminGuard], loadComponent: () => import('./admin/accounts.component').then(m => m.AdminAccountsComponent) },
            { path: 'setup', title: 'Chọn cấp độ', canActivate: [AuthGuard], loadComponent: () => import('./profile/preferences.component').then(m => m.PreferencesComponent), canDeactivate: [unsaved], data: { setup: true, focus: true } },
            { path: 'today', title: 'Hôm nay', canActivate: [AuthGuard], loadComponent: () => import('./today/today.component').then(m => m.TodayComponent) },
            { path: 'dashboard', redirectTo: 'today', pathMatch: 'full' },
            { path: 'learn', title: 'Học', canActivate: [AuthGuard], loadComponent: () => import('./learn/catalog.component').then(m => m.CatalogComponent) },
            { path: 'learn/lessons/:lessonId', title: 'Bài học', canActivate: [AuthGuard], loadComponent: () => import('./learn/lesson.component').then(m => m.LessonComponent) },
            { path: 'learn/attempts/:id', title: 'Làm bài', canActivate: [AuthGuard], loadComponent: () => import('./practice/practice.component').then(m => m.PracticeComponent), canDeactivate: [unsaved], data: { review: false } },
            { path: 'learn/attempts/:id/result', title: 'Kết quả bài học', canActivate: [AuthGuard], loadComponent: () => import('./practice/result.component').then(m => m.ResultComponent), data: { review: false } },
            { path: 'speaking', title: 'Nghe nói', canActivate: [AuthGuard], loadComponent: () => import('./speaking/speaking.component').then(m => m.SpeakingComponent) },
            { path: 'speaking/new', title: 'Tạo bài nghe', canActivate: [AuthGuard], canDeactivate: [unsaved], loadComponent: () => import('./speaking/set-editor.component').then(m => m.SetEditorComponent) },
            { path: 'speaking/library/:id', title: 'Luyện shadowing', canActivate: [AuthGuard], canDeactivate: [unsaved], loadComponent: () => import('./speaking/sentence-practice.component').then(m => m.SentencePracticeComponent), data: { library: true } },
            { path: 'speaking/sets/:id', title: 'Luyện bài nghe', canActivate: [AuthGuard], canDeactivate: [unsaved], loadComponent: () => import('./speaking/sentence-practice.component').then(m => m.SentencePracticeComponent), data: { library: false } },
            { path: 'dictionary', title: 'Tra cứu', canActivate: [AuthGuard], loadComponent: () => import('./dictionary/dictionary.component').then(m => m.DictionaryComponent) },
            { path: 'review', title: 'Ôn tập', canActivate: [AuthGuard], loadComponent: () => import('./review/review.component').then(m => m.ReviewComponent) },
            { path: 'review/items/:id/history', title: 'Lịch sử mục ôn', canActivate: [AuthGuard], loadComponent: () => import('./review/item-history.component').then(m => m.ItemHistoryComponent) },
            { path: 'review/sessions/:id', title: 'Lượt ôn', canActivate: [AuthGuard], loadComponent: () => import('./practice/practice.component').then(m => m.PracticeComponent), canDeactivate: [unsaved], data: { review: true } },
            { path: 'review/sessions/:id/result', title: 'Kết quả ôn tập', canActivate: [AuthGuard], loadComponent: () => import('./practice/result.component').then(m => m.ResultComponent), data: { review: true } },
            { path: 'play', title: 'Chơi', canActivate: [AuthGuard], loadComponent: () => import('./play/play.component').then(m => m.PlayComponent) },
            { path: 'play/rooms/:id', title: 'Phòng đấu', canActivate: [AuthGuard], loadComponent: () => import('./play/room.component').then(m => m.RoomComponent), data: { focus: true } },
            { path: 'play/rooms/:id/result', title: 'Kết quả trận đấu', canActivate: [AuthGuard], loadComponent: () => import('./play/match-result.component').then(m => m.MatchResultComponent) },
            { path: 'profile', title: 'Hồ sơ và cấp độ', canActivate: [AuthGuard], loadComponent: () => import('./profile/preferences.component').then(m => m.PreferencesComponent), canDeactivate: [unsaved], data: { setup: false } },
            { path: 'profile/history', title: 'Lịch sử', canActivate: [AuthGuard], loadComponent: () => import('./profile/history.component').then(m => m.HistoryComponent) },
            { path: 'profile/recordings', title: 'Bản thu của tôi', canActivate: [AuthGuard], loadComponent: () => import('./profile/recordings.component').then(m => m.RecordingsComponent) },
            { path: 'profile/telegram', title: 'Telegram', canActivate: [AuthGuard], loadComponent: () => import('./telegram/telegram.component').then(m => m.TelegramComponent) },
            { path: 'profile/telegram/deliveries/:id', title: 'Bài gửi qua Telegram', canActivate: [AuthGuard], loadComponent: () => import('./telegram/delivery.component').then(m => m.DeliveryComponent) },
        ],
    }];

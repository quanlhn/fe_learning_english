import { Component } from '@angular/core';
import { AdminManagement } from '../../data/management/admin-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';

@Component({ standalone: true, imports: [...UI], template: `
<app-page-header title="Tạo tài khoản admin" subtitle="Chỉ quản trị viên đang đăng nhập được tạo thêm quản trị viên." />
<section class="surface"><app-page-state [loading]="false" [error]="error" [retryable]="false" />@if (notice) { <p class="alert alert-success">{{ notice }}</p> }
<form #form="ngForm" (ngSubmit)="create()"><fieldset [disabled]="busy"><label class="d-block mb-3">Email<input type="email" name="email" class="form-control" [(ngModel)]="email" required email maxlength="254" autocomplete="off"></label><label class="d-block mb-3">Mật khẩu ban đầu<input type="password" name="password" class="form-control" [(ngModel)]="password" required minlength="8" maxlength="128" autocomplete="new-password"></label><label class="d-block mb-3">Nhập lại mật khẩu<input type="password" name="confirmPassword" class="form-control" [(ngModel)]="confirmPassword" required maxlength="128" autocomplete="new-password"></label>
<p>Tài khoản mới có quyền tạo, duyệt và xuất bản nội dung của tất cả kỹ năng.</p><button type="submit" class="btn btn-primary" [disabled]="form.invalid || password!==confirmPassword">{{ busy ? 'Đang tạo…' : 'Tạo admin' }}</button></fieldset></form></section>
` })
export class AdminAccountsComponent extends PageController {
    email = ''; password = ''; confirmPassword = '';
    constructor(private api: AdminManagement) { super(); }
    create() { if (!this.email.trim() || this.password.length<8 || this.password!==this.confirmPassword) return Promise.resolve(); return this.action(async()=>{const account=await this.api.createAdmin({email:this.email.trim(),password:this.password});this.password='';this.confirmPassword='';this.notice=`Đã tạo admin ${account.email}.`;this.email='';}); }
}

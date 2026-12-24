import { Component, inject } from '@angular/core';
import {
	AbstractControl,
	FormControl,
	FormGroup,
	ValidationErrors,
	Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UI } from '../../../lib/components/learner/shared-ui';
import {
	LearnerSession,
	internalDestination,
} from '../../../core/auth/learner-session.service';
import { AuthManagement } from '../../../data/management/auth-management';
import {
	ApiFailure,
	errorMessage,
} from '../../../data/services/learner/api-client.service';
@Component({
	standalone: true,
	imports: [...UI],
	templateUrl: './access.component.html',
})
export class AccessComponent {
	private readonly route = inject(ActivatedRoute);
	readonly register = !!this.route.snapshot.data['register'];
	readonly returnUrl = internalDestination(
		this.route.snapshot.queryParamMap.get('returnUrl'),
	);
	readonly form = new FormGroup(
		{
			email: new FormControl('', {
				nonNullable: true,
				validators: [
					Validators.required,
					Validators.email,
					Validators.maxLength(254),
				],
			}),
			password: new FormControl('', {
				nonNullable: true,
				validators: [
					Validators.required,
					Validators.maxLength(128),
					...(this.register ? [Validators.minLength(8)] : []),
				],
			}),
			confirmPassword: new FormControl('', { nonNullable: true }),
		},
		{
			validators: (control: AbstractControl): ValidationErrors | null =>
				this.register &&
				control.get('password')?.value !== control.get('confirmPassword')?.value
					? { mismatch: true }
					: null,
		},
	);
	submitted = false;
	busy = false;
	error = '';
	fieldErrors: Record<string, string> = {};
	passwordVisible = false;
	/** Read once: signing in or out later must not change this message. */
	readonly expired: boolean;
	constructor(
		private router: Router,
		private api: AuthManagement,
		private session: LearnerSession,
	) {
		this.expired = !this.register && !this.session.authenticated && this.session.expired;
	}
	async submit() {
		this.submitted = true;
		this.error = '';
		this.fieldErrors = {};
		if (this.form.invalid || this.busy) {
			this.form.markAllAsTouched();
			return;
		}
		this.busy = true;
		try {
			const { email, password } = this.form.getRawValue();
			const auth = await (this.register
				? this.api.register({ email: email.trim(), password })
				: this.api.login({ email: email.trim(), password }));
			this.form.reset();
			await this.router.navigateByUrl(
				this.session.isAdmin
					? this.returnUrl === '/today'
						? '/admin/questions'
						: this.returnUrl
					: auth.account.levelConfigured
						? this.returnUrl
						: '/setup?returnUrl=' + encodeURIComponent(this.returnUrl),
			);
		} catch (e) {
			if (e instanceof ApiFailure && e.problem.code === 'EMAIL_ALREADY_REGISTERED') {
				this.fieldErrors['email'] = errorMessage(e);
				return;
			}
			this.error = errorMessage(e);
			// The server names the field in English; say what to fix in Vietnamese.
			if (e instanceof ApiFailure)
				for (const violation of e.problem.errors || [])
					this.fieldErrors[violation.field] = 'Hãy kiểm tra lại ô này.';
		} finally {
			this.busy = false;
		}
	}
}

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthStore } from '../../../core/auth/auth.store';
import { UiAlert } from '../../../shared/ui/ui-feedback';
import { UiButton } from '../../../shared/ui/ui-button';
import { UiInput } from '../../../shared/ui/ui-input';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, UiAlert, UiButton, UiInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<main class="login-shell">
    <section class="login-story" aria-labelledby="story-title">
      <div class="brand"><span class="brand__mark">T/M</span><span>Task Manager</span></div>
      <div class="login-story__copy">
        <p class="eyebrow">Un espacio para avanzar</p>
        <h1 id="story-title">Haz visible<br /><em>lo que sigue.</em></h1>
        <p>Organiza el trabajo pendiente, cierra ciclos y vuelve a lo importante sin ruido.</p>
      </div>
      <div class="progress-rail" aria-hidden="true">
        <span class="is-done"></span><span class="is-done"></span><span class="is-current"></span
        ><span></span>
      </div>
      <p class="login-story__foot">Claridad para el día a día</p>
    </section>
    <section class="login-panel" aria-labelledby="login-title">
      <div class="login-card">
        <p class="eyebrow">Acceso seguro</p>
        <h2 id="login-title">Bienvenido de nuevo</h2>
        <p class="muted">Introduce tus credenciales para abrir tu espacio de trabajo.</p>
        @if (Store.Error(); as error) {
          <ui-alert [Title]="error.Title" [Message]="error.Detail" />
        }
        <form [formGroup]="Form" (ngSubmit)="Submit()" novalidate>
          <ui-input
            Id="username"
            Label="Usuario"
            Autocomplete="username"
            Placeholder="Tu usuario"
            [Control]="Username"
            [Error]="FieldError('username')"
          />
          <ui-input
            Id="password"
            Label="Contraseña"
            Type="password"
            Autocomplete="current-password"
            Placeholder="Tu contraseña"
            [Control]="Password"
            [Error]="FieldError('password')"
          />
          <ui-button Type="submit" [Loading]="Store.IsLoading()" [Disabled]="Form.invalid"
            >Entrar en mi espacio <span aria-hidden="true">→</span></ui-button
          >
        </form>
        <aside class="demo-hint">
          <span aria-hidden="true">i</span>
          <p><strong>Acceso de demostración</strong><br />Usuario: demo · Contraseña: demo1234</p>
        </aside>
      </div>
    </section>
  </main>`,
})
export class LoginPage {
  readonly Store = inject(AuthStore);
  private readonly Router = inject(Router);
  private readonly Route = inject(ActivatedRoute);
  readonly Username = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(100)],
  });
  readonly Password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(200)],
  });
  readonly Form = new FormGroup({ username: this.Username, password: this.Password });
  readonly ReturnUrl = computed(
    () => this.Route.snapshot.queryParamMap.get('returnUrl') ?? '/tasks',
  );

  Submit(): void {
    this.Store.ClearError();
    this.Form.markAllAsTouched();
    if (this.Form.invalid) return;
    this.Store.Login(this.Form.getRawValue())
      .pipe(finalize(() => this.Password.reset()))
      .subscribe({
        next: () => void this.Router.navigateByUrl(this.ReturnUrl()),
        error: () => undefined,
      });
  }
  FieldError(field: 'username' | 'password'): string | null {
    const control = field === 'username' ? this.Username : this.Password;
    if (control.touched && control.hasError('required'))
      return field === 'username' ? 'Introduce tu usuario.' : 'Introduce tu contraseña.';
    return this.Store.Error()?.FieldErrors[field] ?? null;
  }
}

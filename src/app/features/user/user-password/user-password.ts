import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { UserService } from '../service/user-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TuiButton,
  TuiIcon,
  TuiInput,
  TuiInputDirective,
  TuiLabel,
  TuiNotificationTemplate,
  TuiTextfieldComponent,
} from '@taiga-ui/core';
import { AuthService } from '../../auth/service/auth-service';
import { ChangePasswordForm } from '../model/changePassword';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-user-password',
  imports: [
    ReactiveFormsModule,
    TuiInputDirective,
    TuiLabel,
    TuiInput,
    TuiTextfieldComponent,
    TuiButton,
    TuiNotificationTemplate,
    TuiIcon,
    TranslocoPipe,
  ],
  templateUrl: './user-password.html',
  styleUrl: './user-password.less',
})
export class UserPassword implements OnInit {
  private readonly _authService = inject(AuthService); // Get the id from user connected
  private readonly userService = inject(UserService); // Get the data and edit the user
  private _themeService = inject(ThemeService); // Call the service to change color theme
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error

  showPassword = false;
  showConfirmPassword = false;
  title = '';
  protected userId!: number;
  protected userEmail!: string;
  protected messageError = '';
  protected messageSuccess = '';

  ngOnInit() {
    this.title = this.translocoService.translate('user-password.title');
    this.getIdUser();
    this.changeTheme();
  }

  protected changePasswordForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    comparePassword: new FormControl('', [Validators.required]),
  });

  protected getIdUser() {
    this._authService.currentUser$.subscribe((user) => {
      if (user) {
        this.userId = user.id;
        this.userEmail = user.email;
      }
    });
  }

  protected changePassword(): void {
    if (this.changePasswordForm.invalid) {
      this.messageError = this.translocoService.translate('user-password.messages.emptyForm');
      this.isSuccess.set(false);
      this.show.set(true);
      this.changePasswordForm.markAllAsTouched();
      return;
    }

    const formValue = this.changePasswordForm.getRawValue();

    // Vérification de l'adresse e-mail
    if (formValue.email?.trim().toLowerCase() !== this.userEmail?.trim().toLowerCase()) {
      this.messageError = this.translocoService.translate('user-password.messages.invalidEmail');
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    // Vérification des mots de passe
    if (formValue.password !== formValue.comparePassword) {
      this.messageError = this.translocoService.translate(
        'user-password.messages.passwordMismatch',
      );
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    if (!this.userId) {
      this.messageError = this.translocoService.translate('user-password.messages.updateError');
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    this.userService
      .changePassword(this.userId, formValue as ChangePasswordForm)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.messageSuccess = this.translocoService.translate(
            'user-password.messages.updateSuccess',
          );
          this.isSuccess.set(true);
          this.show.set(true);
          this.changePasswordForm.reset();
        },

        error: () => {
          this.messageError = this.translocoService.translate('user-password.messages.updateError');
          this.isSuccess.set(false);
          this.show.set(true);
        },
      });
  }

  protected reset(): void {
    this.changePasswordForm.reset();
    this.messageSuccess = this.translocoService.translate('user-password.messages.cancelSuccess');
    this.isSuccess.set(true);
    this.show.set(true);
  }

  changeTheme() {
    this.isDarkMode = this._themeService.isDarkMode(); // Get current theme
    this._themeService.darkMode$.subscribe((mode: boolean) => (this.isDarkMode = mode)); // Watch changes in dark mode (reactive)
  }
}

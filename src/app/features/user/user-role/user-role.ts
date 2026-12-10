import { Component, inject, signal } from '@angular/core';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { UserService } from '../service/user-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { UserRoleForm } from '../model/userRoleForm';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TuiButton,
  TuiDialogContext,
  TuiDropdown, TuiIcon,
  TuiNotificationTemplate,
  TuiTextfield,
} from '@taiga-ui/core';
import { Role } from '../enum/role';
import { TuiChevron, TuiDataListWrapper, TuiSelect } from '@taiga-ui/kit';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-user-role',
  imports: [
    ReactiveFormsModule,
    TuiTextfield,
    TuiChevron,
    TuiSelect,
    TuiDropdown,
    TuiDataListWrapper,
    TuiButton,
    TuiNotificationTemplate,
    TuiIcon,
    TranslocoPipe,
  ],
  templateUrl: './user-role.html',
  styleUrl: './user-role.less',
})
export class UserRole {
  private readonly context = inject<TuiDialogContext<boolean>>(POLYMORPHEUS_CONTEXT);
  private _userService = inject(UserService); // Call the service to get a list of users
  private themeService = inject(ThemeService); // Call the service to change color theme
  private readonly _router = inject(Router); // Tool to navigate
  private readonly translocoService = inject(TranslocoService);

  // The user transit from userList
  user = (this.context as any).data;

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error
  protected messageError = '';
  protected messageSuccess = '';

  protected readonly stringifyRole = (role: Role | null): string =>
    role ? this.translocoService.translate(`userRole.roles.${role}`) : '';

  protected readonly roles = [Role.MEMBER, Role.MODERATOR];

  protected editUserRoleForm = new FormGroup({
    role: new FormControl<Role | null>(null, {
      validators: [Validators.required],
    }),
  });

  protected updateUserRole(): void {
    if (this.editUserRoleForm.invalid) {
      this.editUserRoleForm.markAllAsTouched();
      this.messageError = this.translocoService.translate('userRole.form.roleRequired');
      return;
    }

    this.messageError = '';
    this.messageSuccess = '';

    const formValue: UserRoleForm = {
      role: this.editUserRoleForm.getRawValue().role!,
    };

    // console.log('JSON envoyé :', formValue);

    this._userService.updateUserRole(this.user.id, formValue).subscribe({
      next: () => {
        this.messageSuccess = this.translocoService.translate('userRole.messages.updateSuccess', {
          name: this.user.name,
        });

        this.messageError = '';
        this.isSuccess.set(true);
        this.show.set(true);

        setTimeout(() => {
          this.context.completeWith?.(true);
        }, 2000);
      },

      error: () => {
        this.messageError = this.translocoService.translate('userRole.messages.updateError');

        this.messageSuccess = '';
        this.isSuccess.set(false);
        this.show.set(true);
      },
    });
  }
}

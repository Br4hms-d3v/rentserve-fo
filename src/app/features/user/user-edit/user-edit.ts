import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TuiButton,
  TuiCalendar,
  TuiDropdown,
  TuiInputDirective,
  TuiLabel,
  TuiNotificationTemplate,
  TuiTextfieldComponent,
} from '@taiga-ui/core';
import { TuiInputDateDirective } from '@taiga-ui/kit';
import { AuthService } from '../../auth/service/auth-service';
import { UserService } from '../service/user-service';
import { UserModel } from '../model/user';
import { UserForm } from '../model/userForm';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-user-edit',
  imports: [
    ReactiveFormsModule,
    TuiButton,
    TuiCalendar,
    TuiInputDateDirective,
    TuiInputDirective,
    TuiLabel,
    TuiTextfieldComponent,
    TuiDropdown,
    TuiNotificationTemplate,
    TranslocoPipe,
  ],
  templateUrl: './user-edit.html',
  styleUrl: './user-edit.less',
})
export class UserEdit implements OnInit {
  private readonly _authService = inject(AuthService); // Get the id from user connected
  private readonly userService = inject(UserService); // Get the data and edit the user
  private readonly translocoService = inject(TranslocoService);

  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error

  protected userId!: number;
  protected userToken!: string;
  userModel!: UserModel;
  protected messageError = '';
  protected messageSuccess = '';

  ngOnInit() {
    this.getIdUser();
    this.getUserDetail();
  }

  protected editUserForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    firstName: new FormControl('', [Validators.required]),
    birthdate: new FormControl<Date | null>(null, [Validators.required]),
    pseudo: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    street: new FormControl('', [Validators.required]),
    city: new FormControl('', [Validators.required]),
    zipCode: new FormControl('', [Validators.required]),
  });

  protected getIdUser() {
    this._authService.currentUser$.subscribe((user) => {
      if (user) {
        this.userId = user.id;
        this.userToken = user.token;
        // console.log(this.userId);
      }
    });
  }

  protected getUserDetail() {
    this.userService.getUser(this.userId).subscribe({
      next: (user) => {
        this.userModel = user;
        // console.log(this.userModel);
        this.editUserForm.get('name')?.patchValue(this.userModel.name);
        this.editUserForm.get('firstName')?.patchValue(this.userModel.firstName);
        this.editUserForm.get('birthdate')?.patchValue(this.userModel.birthdate);
        this.editUserForm.get('pseudo')?.patchValue(this.userModel.pseudo);
        this.editUserForm.get('email')?.patchValue(this.userModel.email);
        this.editUserForm.get('street')?.patchValue(this.userModel.street);
        this.editUserForm.get('city')?.patchValue(this.userModel.city);
        this.editUserForm.get('zipCode')?.patchValue(this.userModel.zipCode);
      },
    });
  }

  protected updateUser() {
    this.editUserForm.markAllAsTouched();

    if (this.editUserForm.invalid) {
      this.messageError = this.translocoService.translate('user-edit.messages.invalidForm');
      this.isSuccess.set(false);
      this.show.set(true);
    }

    this.userService.editUser(this.userId, <UserForm>this.editUserForm.value).subscribe({
      next: (userData) => {
        this.editUserForm.patchValue(userData);
        this._authService.updatePseudo(this.editUserForm.value.firstName);
        this.messageSuccess = this.translocoService.translate('user-edit.messages.updateSuccess');
        this.isSuccess.set(true);
        this.show.set(true);
      },
      error: (error) => {
        this.messageError = this.translocoService.translate('user-edit.messages.updateError');
        this.isSuccess.set(false);
        this.show.set(true);
      },
    });
  }

  onCancel(): void {
    this.editUserForm.patchValue({
      name: this.userModel.name,
      firstName: this.userModel.firstName,
      birthdate: this.userModel.birthdate,
      pseudo: this.userModel.pseudo,
      email: this.userModel.email,
      street: this.userModel.street,
      city: this.userModel.city,
      zipCode: this.userModel.zipCode,
    });

    this.editUserForm.markAsPristine();
    this.editUserForm.markAsUntouched();

    this.messageSuccess = this.translocoService.translate('user-edit.messages.cancelSuccess');
    this.isSuccess.set(false);
    this.show.set(true);
  }
}

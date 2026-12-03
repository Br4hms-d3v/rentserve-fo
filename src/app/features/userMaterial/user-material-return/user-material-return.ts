import {
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  TuiButton,
  TuiIcon,
  TuiInput,
  TuiLabel,
  TuiNotificationTemplate,
  TuiTextfield,
} from '@taiga-ui/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  TuiChevron,
  TuiDataListWrapperComponent,
  TuiSelectDirective,
  TuiSwitch,
} from '@taiga-ui/kit';
import { State } from '../enum/state';
import { UserMaterialService } from '../service/user-material-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { timer } from 'rxjs';
import { UserMaterialReturnForm } from '../model/user-material-return-form';

@Component({
  selector: 'app-user-material-return',
  imports: [
    TuiIcon,
    TuiLabel,
    TuiTextfield,
    TuiButton,
    TuiInput,
    ReactiveFormsModule,
    TuiChevron,
    TuiDataListWrapperComponent,
    TuiSelectDirective,
    TuiSwitch,
    TuiNotificationTemplate,
    TranslocoDirective,
  ],
  templateUrl: './user-material-return.html',
  styleUrl: './user-material-return.less',
})
export class UserMaterialReturn implements OnInit {
  private userMaterialService = inject(UserMaterialService); // Call the service to create a new usermaterial
  private _themeService = inject(ThemeService); // Call the service to change color theme
  private readonly _router = inject(Router); // Tool to navigate
  private readonly _route = inject(ActivatedRoute); // Get the id of the material (by url)s
  private readonly destroyRef = inject(DestroyRef);
  private readonly _translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  userMaterialId!: number;
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error
  protected readonly notificationMessage = signal('');
  private readonly _cdr = inject(ChangeDetectorRef);
  protected readonly stringifyState = (state: State): string =>
    this._translocoService.translate(`states.${state}`);
  protected readonly states = Object.values(State);

  protected readonly returnUserMaterialForm = new FormGroup({
    isAvailable: new FormControl(true, {
      nonNullable: true,
      validators: [Validators.required],
    }),

    state: new FormControl<State | null>(null, {
      validators: [Validators.required],
    }),
  });

  constructor() {
    // Actualiser l'affichage lorsque la langue change
    this._translocoService.langChanges$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this._cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    this.getRoute();
    this.changeTheme();
  }

  private getRoute(): void {
    this._route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params['id']);
      this.userMaterialId = id;
      if (!Number.isInteger(id) || id <= 0) {
        this.notificationMessage.set(this.translate('validation.invalidId'));
        this.isSuccess.set(false);
        this.show.set(true);
      }
    });
  }

  protected returnUserMaterial(): void {
    // Vérification du formulaire
    if (this.returnUserMaterialForm.invalid) {
      this.returnUserMaterialForm.markAllAsTouched();
      this.notificationMessage.set(this.translate('validation.requiredFields'));
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    // Vérification de l'identifiant
    if (!Number.isInteger(this.userMaterialId) || this.userMaterialId <= 0) {
      this.notificationMessage.set(this.translate('validation.invalidId'));
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    const formValue = this.returnUserMaterialForm.getRawValue();

    const payload: UserMaterialReturnForm = {
      id: this.userMaterialId,
      available: formValue.isAvailable,
      state: formValue.state!,
    };

    this.userMaterialService
      .returnUserMaterial(this.userMaterialId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.returnUserMaterialForm.patchValue({
            isAvailable: result.available,
            state: result.state as State,
          });
          this.notificationMessage.set(this.translate('notification.success'));
          this.isSuccess.set(true);
          this.show.set(true);
          timer(2000)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
              this._router.navigate(['/user-material', 'my-user-material']);
            });
        },

        error: () => {
          this.notificationMessage.set(this.translate('notification.error'));
          this.isSuccess.set(false);
          this.show.set(true);
        },
      });
  }

  protected onBack(): void {
    this.returnUserMaterialForm.reset({
      isAvailable: true,
      state: null,
    });
    this._router.navigate(['/user-material', 'my-user-material']);
  }

  private changeTheme(): void {
    this.isDarkMode = this._themeService.isDarkMode();

    this._themeService.darkMode$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode: boolean) => {
        this.isDarkMode = mode;
      });
  }

  private translate(key: string): string {
    return this._translocoService.translate(`userMaterialReturn.${key}`);
  }
}

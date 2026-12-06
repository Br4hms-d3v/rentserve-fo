import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TuiBreadcrumbs, TuiDataListWrapperComponent, TuiSwitch } from '@taiga-ui/kit';
import {
  TuiButton,
  TuiDropdown,
  TuiFilterByInputPipe, TuiIcon,
  TuiInputDirective,
  TuiLabel, TuiLink,
  TuiNotificationTemplate,
  TuiTextfieldComponent,
  TuiTextfieldOptionsDirective,
} from '@taiga-ui/core';
import { FavorService } from '../service/favor-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { CategoryService } from '../../category/service/category-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FavorDetailModel } from '../model/favorlDetail';
import { FavorForm } from '../model/FavorForm';
import { TuiItem } from '@taiga-ui/cdk';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-favor-edit',
  imports: [
    FormsModule,
    RouterLink,
    ReactiveFormsModule,
    TuiBreadcrumbs,
    TuiItem,
    TuiButton,
    TuiDataListWrapperComponent,
    TuiFilterByInputPipe,
    TuiInputDirective,
    TuiLabel,
    TuiDropdown,
    TuiNotificationTemplate,
    TuiSwitch,
    TuiTextfieldComponent,
    TuiTextfieldOptionsDirective,
    TuiLink,
    TuiIcon,
    TranslocoPipe,
  ],
  templateUrl: './favor-edit.html',
  styleUrl: './favor-edit.less',
})
export class FavorEdit implements OnInit {
  private favorService = inject(FavorService); // Service to call update and get favor
  private themeService = inject(ThemeService); // Call the service to change color theme
  private readonly _categoryService = inject(CategoryService); // Service to call list of category
  private readonly _router = inject(Router); // Tool to navigate
  private readonly _route = inject(ActivatedRoute); // Get the id of the material (by url)s
  private readonly translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error

  favorId!: number;
  favorModel!: FavorDetailModel;
  categoriesList: string[] = [];
  protected messageError = '';
  protected messageSuccess = '';
  title = '';

  // Breadcrumbs
  protected links: {
    caption: string;
    routerLink?: string;
  }[] = [];

  private initializeTranslations(): void {
    this.title = this.translocoService.translate('favorEdit.title');

    this.links = [
      {
        caption: this.translocoService.translate('common.home'),
        routerLink: '/dashboard',
      },
      {
        caption: this.translocoService.translate('favorEdit.breadcrumb.list'),
        routerLink: '/favor/all-favour',
      },
      {
        caption: this.translocoService.translate('favorEdit.breadcrumb.edit'),
      },
    ];
  }

  ngOnInit() {
    this.initializeTranslations();
    this.getRoute();
    this.getFavor();
    this.getCategories();
    this.changeTheme();
  }

  protected editFavorForm = new FormGroup({
    category: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    nameFavor: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    isAvailable: new FormControl(false, {
      nonNullable: true,
    }),
  });

  getRoute() {
    this._route.params.subscribe((params) => {
      this.favorId = params['id'];
    });
  }

  protected getFavor() {
    this.favorService.getFavor(this.favorId).subscribe({
      next: (result) => {
        this.favorModel = result;
        this.editFavorForm.get('category')?.patchValue(this.favorModel.nameCategory);
        this.editFavorForm.get('nameFavor')?.patchValue(this.favorModel.nameFavor);
        this.editFavorForm.get('isAvailable')?.patchValue(this.favorModel.isAvailable);
      },

      error: (err) => {
        // console.error(err);
      },
    });
  }

  protected getCategories(): void {
    this._categoryService
      .getCategories()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (listCat) => {
          this.categoriesList = listCat
            .map((category) => category.nameCategory)
            .sort((a, b) => a.localeCompare(b, this.translocoService.getActiveLang()));
        },

        error: (err) => {
          // console.error('Error loading categories:', err);
          this.messageError =
            err.error?.message ??
            this.translocoService.translate('favorEdit.notifications.registrationError');

          this.isSuccess.set(false);
          this.show.set(true);
        },
      });
  }

  protected onSubmitEditFavor(): void {
    this.editFavorForm.markAllAsTouched();

    // Check form validity
    if (this.editFavorForm.invalid) {
      this.messageError = this.translocoService.translate(
        'favorEdit.notifications.validationError',
      );

      this.isSuccess.set(false);
      this.show.set(true);

      return;
    }

    // Update favor
    this.favorService
      .editFavor(this.favorId, this.editFavorForm.getRawValue() as FavorForm)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: () => {
          this.messageSuccess = this.translocoService.translate(
            'favorEdit.notifications.updateSuccess',
          );

          this.isSuccess.set(true);
          this.show.set(true);

          setTimeout(() => {
            this._router.navigate(['favor', 'all-favour']);
          }, 2000);
        },

        error: (err) => {
          console.error('Error updating favor:', err);

          this.messageError =
            err.error?.message ??
            this.translocoService.translate('favorEdit.notifications.updateError');

          this.isSuccess.set(false);
          this.show.set(true);
        },
      });
  }

  changeTheme() {
    this.isDarkMode = this.themeService.isDarkMode(); // Get current theme
    this.themeService.darkMode$.subscribe((mode: boolean) => (this.isDarkMode = mode)); // Watch changes in dark mode (reactive)
  }
}

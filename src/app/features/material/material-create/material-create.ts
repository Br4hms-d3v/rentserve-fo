import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuiButton,
  TuiDropdown,
  TuiFilterByInputPipe,
  TuiIcon,
  TuiInput, TuiLink,
  TuiNotification,
  TuiTextfield,
} from '@taiga-ui/core';
import { MaterialService } from '../service/material-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../category/service/category-service';
import { MaterialForm } from '../model/material-form';
import { TuiBreadcrumbs, TuiDataListWrapper, TuiSwitch } from '@taiga-ui/kit';
import { TuiItem } from '@taiga-ui/cdk';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-material-create',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    TuiBreadcrumbs,
    TuiTextfield,
    TuiInput,
    TuiDropdown,
    TuiDataListWrapper,
    TuiFilterByInputPipe,
    TuiItem,
    TuiSwitch,
    TuiButton,
    TuiIcon,
    TuiNotification,
<<<<<<< HEAD
=======
    TranslocoPipe,
>>>>>>> 8d0eee2 (Translate the material create page into English, Dutch, and German)
    TuiLink,
  ],
  templateUrl: './material-create.html',
  styleUrl: './material-create.less',
})
export class MaterialCreate implements OnInit {
  private materialService = inject(MaterialService);
  private themeService = inject(ThemeService);
  private readonly _categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for succes or Red error
  categoriesList: string[] = []; // Get a list of categories
  protected messageError = '';
  protected messageSuccess = '';
  title = 'Nouveau materiel';

  // Breadcrumbs
  protected links = [
    {
      key: 'materialCreate.breadcrumbs.home',
      routerLink: '/dashboard',
    },
    {
      key: 'materialCreate.breadcrumbs.materials',
      routerLink: '/material/all-materials',
    },
    {
      key: 'materialCreate.breadcrumbs.create',
      routerLink: '/material/create/new-material',
    },
  ];

  protected readonly newMaterialForm = new FormGroup({
    category: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    nameMaterial: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    isAvailable: new FormControl(false, {
      nonNullable: true,
    }),
  });

  ngOnInit() {
    this.getCategories();
    this.changeTheme();
    this.changeLanguage();
  }

  private changeTheme(): void {
    this.isDarkMode = this.themeService.isDarkMode();

    this.themeService.darkMode$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode: boolean) => {
        this.isDarkMode = mode;
      });
  }

  protected getCategories(): void {
    this._categoryService.getCategories().subscribe({
      next: (listCat) => {
        this.categoriesList = listCat
          .map((category) => category.nameCategory)
          .sort((a, b) => a.localeCompare(b, 'fr'));
      },

      error: () => {
        this.categoriesList = [];
        this.messageError = 'Impossible de récupérer la liste des catégories.';
      },
    });
  }

  protected onSubmitNewMaterial(): void {
    if (this.newMaterialForm.invalid) {
      this.newMaterialForm.markAllAsTouched();
      return;
    }

    const materialData = this.newMaterialForm.getRawValue() as MaterialForm;

    this.materialService.createMaterial(materialData).subscribe({
      next: () => {
        this.isSuccess.set(true);

        this.messageSuccess = this.translocoService.translate(
          'materialCreate.notifications.success',
        );

        this.messageError = '';

        this.show.set(true);

        this.newMaterialForm.reset({
          category: '',
          nameMaterial: '',
          isAvailable: false,
        });
      },

      error: (err) => {
        this.isSuccess.set(false);

        this.messageError =
          err.error?.message ??
          this.translocoService.translate('materialCreate.notifications.error');

        this.messageSuccess = '';

        this.show.set(true);
      },
    });
  }

  protected resetForm(): void {
    this.newMaterialForm.reset({
      category: '',
      nameMaterial: '',
      isAvailable: false,
    });
  }

  private sortCategories(): void {
    this.categoriesList.sort((a, b) => a.localeCompare(b, this.translocoService.getActiveLang()));
  }

  private updateTranslations(): void {
    this.title = this.translocoService.translate('materialCreate.title');
  }

  private changeLanguage(): void {
    this.updateTranslations();

    this.translocoService.langChanges$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.updateTranslations();

      // Re-sort categories according to active language
      this.sortCategories();
    });
  }
}

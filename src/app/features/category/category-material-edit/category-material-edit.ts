import { Component, inject, OnInit, signal } from '@angular/core';
import { TuiBreadcrumbs } from '@taiga-ui/kit';
import { TuiItem } from '@taiga-ui/cdk';
import {
  TuiButton,
  TuiInput,
  TuiLink,
  TuiNotificationTemplate,
  TuiTextfield,
} from '@taiga-ui/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../service/category-service';
import { CategoryDetailModel } from '../model/categoryDetail';
import { ThemeService } from '../../../core/services/ThemeService';
import { CategoryForm } from '../model/category-form';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-category-material-edit',
  imports: [
    TuiBreadcrumbs,
    TuiItem,
    TuiLink,
    RouterLink,
    NgClass,
    ReactiveFormsModule,
    TuiTextfield,
    TuiInput,
    TuiButton,
    TuiNotificationTemplate,
    TranslocoPipe,
    TranslocoDirective,
  ],
  templateUrl: './category-material-edit.html',
  styleUrl: './category-material-edit.less',
})
export class CategoryMaterialEdit implements OnInit {
  private readonly _route = inject(ActivatedRoute); // Get the id of the material (by url)s
  private readonly _categoryService = inject(CategoryService); // Call the service to get the id of category and update the category
  private readonly _router = inject(Router); // Tool to navigate
  private themeService = inject(ThemeService); // Call the service to change color theme
  private readonly _translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error

  categoryId!: number;
  categoryModel!: CategoryDetailModel;
  title = 'Modifier la catégorie';
  protected messageError = '';
  protected messageSuccess = '';

  // Breadcrumbs
  protected links = [
    {
      caption: 'breadcrumbs.home',
      routerLink: '/dashboard',
    },
    {
      caption: "breadcrumbs.editCategory'",
      routerLink: null,
    },
  ];

  ngOnInit() {
    this.getRoute();
    this.getCategory();
    this.changeTheme();
  }

  protected editCategoryForm = new FormGroup({
    nameCategory: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
  });

  getRoute() {
    this._route.params.subscribe((params) => {
      this.categoryId = params['id'];
      // console.log(this.categoryId);
    });
  }

  getCategory() {
    this._categoryService.getCategory(this.categoryId).subscribe({
      next: (categoryName) => {
        this.categoryModel = categoryName;
        this.editCategoryForm.get('nameCategory')?.patchValue(this.categoryModel.nameCategory);
      },
      error: () => {
        this.messageError = this._translocoService.translate(
          'categoryMaterialEdit.messages.getError',
        );
      },
    });
  }

  onSubmitEditCategory(): void {
    this.editCategoryForm.markAllAsTouched();

    if (this.editCategoryForm.invalid) {
      this.messageError = this._translocoService.translate(
        'categoryMaterialEdit.messages.requiredError',
      );
      this.messageSuccess = '';
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    const categoryData: CategoryForm = {
      nameCategory: this.editCategoryForm.controls.nameCategory.value!.trim(),
    };

    this._categoryService.editCategory(this.categoryId, categoryData).subscribe({
      next: (updatedCategory) => {
        this.editCategoryForm.patchValue(updatedCategory);
        this.messageSuccess = this._translocoService.translate(
          'categoryMaterialEdit.messages.success',
        );
        this.messageError = '';
        this.isSuccess.set(true);
        this.show.set(true);

        setTimeout(() => {
          this._router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (error: { error?: { message?: string } }) => {
        this.messageError = this._translocoService.translate(
          'categoryMaterialEdit.messages.updateError',
        );
        this.messageSuccess = '';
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

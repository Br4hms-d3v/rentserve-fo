import { Component, EventEmitter, inject, Input, Output, output, signal } from '@angular/core';
import { TuiButton, TuiNotificationTemplate } from '@taiga-ui/core';
import { CategoryService } from '../service/category-service';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-category-delete',
  imports: [TuiButton, TuiNotificationTemplate, TranslocoPipe, TranslocoDirective],
  templateUrl: './category-delete.html',
  styleUrl: './category-delete.less',
})
export class CategoryDelete {
  private readonly _categoryService = inject(CategoryService); // Call the service to get the id of category and update the category
  private readonly _translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error
  protected messageError = '';
  protected messageSuccess = '';

  @Input({ required: true }) id!: number;
  @Input() message = 'categoryDelete.defaultMessage';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  protected onConfirm() {
    this._categoryService.deleteCategory(this.id).subscribe({
      next: () => {
        this.messageSuccess = this._translocoService.translate('categoryDelete.messages.success');
        this.messageError = '';
        this.isSuccess.set(true);
        this.show.set(true);
        this.confirmed.emit();
      },
      error: () => {
        this.messageError = this._translocoService.translate('categoryDelete.messages.error');
        this.messageSuccess = '';
        this.isSuccess.set(false);
        this.show.set(true);
      },
    });
  }

  protected get translatedMessage(): string {
    return this._translocoService.translate(this.message);
  }
}

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import { MaterialService } from '../service/material-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ThemeService } from '../../../core/services/ThemeService';
import { TuiBreadcrumbs } from '@taiga-ui/kit';
import { TuiItem } from '@taiga-ui/cdk';
import { TuiButton, TuiIcon, TuiLink, TuiNotificationTemplate } from '@taiga-ui/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-material-delete',
  imports: [
    TuiBreadcrumbs,
    RouterLink,
    TuiItem,
    TuiButton,
    TuiIcon,
    TuiLink,
    TuiNotificationTemplate,
    FormsModule,
    TranslocoDirective,
  ],
  templateUrl: './material-delete.html',
  styleUrl: './material-delete.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialDelete implements OnInit {
  private materialService = inject(MaterialService); // Service to call delete material
  private readonly _route = inject(ActivatedRoute); // Get the id of the material (by url)s
  private readonly _router = inject(Router); // Tool to navigate
  private readonly _themeService = inject(ThemeService); // Call the service to change color theme
  private readonly cdr = inject(ChangeDetectorRef); // Checks if something has changed in the HTML
  private readonly translocoService = inject(TranslocoService);

  private readonly destroy$ = new Subject<void>();
  protected isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error
  protected readonly isDeleting = signal(false);
  protected messageError = '';
  protected messageSuccess = '';
  protected materialId!: number;
  protected nameMaterial!: string;

  // Breadcrumbs
  protected links = [
    {
      caption: 'materialDelete.breadcrumbs.home',
      routerLink: '/dashboard',
    },
    {
      caption: 'materialDelete.breadcrumbs.materials',
      routerLink: '/material/all-materials',
    },
    {
      caption: 'materialDelete.breadcrumbs.delete',
    },
  ];

  protected get title(): string {
    return this.translocoService.translate('materialDelete.title');
  }

  ngOnInit(): void {
    this.materialId = Number(this._route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.materialId) || this.materialId <= 0) {
      this.messageError = this.translocoService.translate('materialDelete.notifications.invalidId');
      this.isSuccess.set(false);
      this.show.set(true);
      return;
    }

    this.getMaterial();
    this.changeTheme();
  }

  protected getMaterial(): void {
    this.materialService
      .getMaterial(this.materialId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.nameMaterial = data.nameMaterial;
          this.cdr.markForCheck();
        },

        error: () => {
          this.messageError = this.translocoService.translate(
            'materialDelete.notifications.getError',
          );
          this.isSuccess.set(false);
          this.show.set(true);
          this.cdr.markForCheck();
        },
      });
  }

  protected deleteMaterial(): void {
    if (this.isDeleting() || !this.nameMaterial) {
      return;
    }

    this.isDeleting.set(true);

    this.materialService
      .deleteMaterial(this.materialId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.messageSuccess = this.translocoService.translate(
            'materialDelete.notifications.deleteSuccess',
          );
          this.isSuccess.set(true);
          this.show.set(true);
          this.isDeleting.set(false);
          this.cdr.markForCheck();
          setTimeout(() => {
            this._router.navigate(['/material/all-materials']);
          }, 2000);
        },

        error: () => {
          this.messageError = this.translocoService.translate(
            'materialDelete.notifications.deleteError',
          );
          this.isSuccess.set(false);
          this.show.set(true);
          this.isDeleting.set(false);
          this.cdr.markForCheck();
        },
      });
  }

  changeTheme(): void {
    this.isDarkMode = this._themeService.isDarkMode();

    this._themeService.darkMode$.pipe(takeUntil(this.destroy$)).subscribe((mode: boolean) => {
      this.isDarkMode = mode;
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

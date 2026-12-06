import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { TuiBreadcrumbs } from '@taiga-ui/kit';
import { TuiButton, TuiIcon, TuiLink, TuiNotificationTemplate } from '@taiga-ui/core';
import { TuiItem } from '@taiga-ui/cdk';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FavorService } from '../service/favor-service';
import { ThemeService } from '../../../core/services/ThemeService';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-favor-delete',
  imports: [
    TuiBreadcrumbs,
    TuiItem,
    RouterLink,
    TuiButton,
    TuiNotificationTemplate,
    TuiIcon,
    TuiLink,
    TranslocoDirective,
  ],
  templateUrl: './favor-delete.html',
  styleUrl: './favor-delete.less',
})
export class FavorDelete implements OnInit {
  private favorService = inject(FavorService); // Service to call delete favor
  private readonly _route = inject(ActivatedRoute); // Get the id of the favor (by url)s
  private readonly _router = inject(Router); // Tool to navigate
  private readonly _themeService = inject(ThemeService); // Call the service to change color theme
  private readonly cdr = inject(ChangeDetectorRef); // Checks if something has changed in the HTML
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);

  isDarkMode = false; // Change theme from light to dark
  protected readonly show = signal(false); // Show notification
  protected readonly isSuccess = signal(false); // Change color Green for success or Red error
  protected readonly isDeleting = signal(false);
  protected messageError = '';
  protected messageSuccess = '';
  favorId!: number;
  nameFavor!: string;

  // Breadcrumbs
  protected links = [
    {
      caption: 'favorDelete.breadcrumbs.home',
      routerLink: '/dashboard',
    },
    {
      caption: 'favorDelete.breadcrumbs.services',
      routerLink: '/favor/all-favour',
    },
    {
      caption: 'favorDelete.breadcrumbs.delete',
    },
  ];

  protected get title(): string {
    return this.translocoService.translate('favorDelete.title');
  }

  ngOnInit(): void {
    this.favorId = Number(this._route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.favorId) || this.favorId <= 0) {
      this.handleError(this.translocoService.translate('favorDelete.errors.invalidId'));
      return;
    }

    this.getFavor();
    this.changeTheme();
  }

  protected getFavor() {
    this.favorService.getFavor(this.favorId).subscribe({
      next: (data) => {
        this.favorId = data.id;
        this.nameFavor = data.nameFavor;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error(error);
      },
    });
  }

  protected deleteFavor(): void {
    if (this.isDeleting() || !this.nameFavor) {
      return;
    }

    this.isDeleting.set(true);

    this.favorService
      .deleteFavor(this.favorId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.messageSuccess = this.translocoService.translate('favorDelete.success');

          this.isSuccess.set(true);
          this.show.set(true);
          this.isDeleting.set(false);

          setTimeout(() => {
            this._router.navigate(['/favor/all-favour']);
          }, 2000);
        },

        error: () => {
          this.isDeleting.set(false);

          this.handleError(this.translocoService.translate('favorDelete.errors.deleteError'));
        },
      });
  }

  changeTheme(): void {
    this.isDarkMode = this._themeService.isDarkMode();

    this._themeService.darkMode$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode: boolean) => {
        this.isDarkMode = mode;
      });
  }

  private handleError(message: string): void {
    this.messageError = message;
    this.messageSuccess = '';

    this.isSuccess.set(false);
    this.show.set(true);
  }
}

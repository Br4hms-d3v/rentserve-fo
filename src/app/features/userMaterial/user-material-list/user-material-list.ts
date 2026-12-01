import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ThemeService } from '../../../core/services/ThemeService';
import { UserMaterialService } from '../service/user-material-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TuiBreadcrumbs, TuiPagination } from '@taiga-ui/kit';
import { TuiButton, TuiIcon, TuiLink } from '@taiga-ui/core';
import { NgClass } from '@angular/common';
import { TuiItem } from '@taiga-ui/cdk';
import { UserMaterialModel } from '../model/userMaterial';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-user-material-list',
  imports: [
    TuiBreadcrumbs,
    TuiLink,
    TuiPagination,
    NgClass,
    TuiItem,
    RouterLink,
    TuiButton,
    TuiIcon,
    TranslocoDirective,
  ],
  templateUrl: './user-material-list.html',
  styleUrl: './user-material-list.less',
})
export class UserMaterialList implements OnInit {
  private readonly _userMaterialService = inject(UserMaterialService); // call the service to display user material from name material
  private readonly _route = inject(ActivatedRoute); // Get the id of the material (by url)s
  private readonly _themeService = inject(ThemeService); // Call the service to change color
  private readonly router = inject(Router);
  private readonly _cdr = inject(ChangeDetectorRef);

  isDarkMode = false; // Change theme from light to dark
  nameMaterial!: string;
  protected userMaterialsByMaterial: UserMaterialModel[] = [];
  messageError = '';

  // Breadcrumbs
  protected links = [
    {
      caption: 'userMaterialList.breadcrumbs.home',
      routerLink: '/dashboard',
    },
    {
      caption: 'userMaterialList.breadcrumbs.materials',
      routerLink: '/material/all-materials',
    },
    {
      caption: 'userMaterialList.breadcrumbs.availableMaterials',
    },
  ];

  // Pagination
  protected index = 0;
  protected length = 0;
  protected size = 32;

  ngOnInit() {
    this.nameMaterial = String(this._route.snapshot.paramMap.get('nameMaterial'));
    this.getUserMaterialByMaterial();
    this.changeTheme();
  }

  protected getUserMaterialByMaterial() {
    this._userMaterialService.getUserMaterialByMaterial(this.nameMaterial).subscribe({
      next: (userMaterialsList) => {
        this.userMaterialsByMaterial = userMaterialsList;
        this.userMaterialsByMaterial = userMaterialsList;
        this.length = Math.ceil(userMaterialsList.length / this.size);
        this.index = 0;
        this._cdr.detectChanges();
      },
      error: () => {
        this.messageError = 'Impossible de charger les matériels. Veuillez réessayer.';
        this.userMaterialsByMaterial = [];
        this.length = 0;
      },
    });
  }

  protected paginatedUserMaterials(): UserMaterialModel[] {
    const start = this.index * this.size;
    return this.userMaterialsByMaterial.slice(start, start + this.size);
  }

  goToRental(materialId: number) {
    this.router.navigate(['/rental', 'new-rental', materialId]);
  }

  changeTheme() {
    this.isDarkMode = this._themeService.isDarkMode(); // Get current theme
    this._themeService.darkMode$.subscribe((mode: boolean) => (this.isDarkMode = mode)); // Watch changes in dark mode (reactive)
  }
}

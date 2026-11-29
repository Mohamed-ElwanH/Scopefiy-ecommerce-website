import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { CartService } from '../../../core/services/cart-service';
import { CategoryService } from '../../../core/services/category-service';
import { SubCategoryService } from '../../../core/services/subCategory-service';
import { ThemeService } from '../../../core/services/theme-service';
import { ICategory } from '../../../core/models/category.model';
import { ISubCategory } from '../../../core/models/subCategory.model';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  constructor(
    private _authService: AuthService,
    private _cartService: CartService,
    private _categoryService: CategoryService,
    private _subCategoryService: SubCategoryService,
    private _themeService: ThemeService,
    private _elementRef: ElementRef<HTMLElement>,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  name = signal(''); //if name exists then there's someonelogged in and if not then not
  isAdmin = signal(false);
  cartCount = signal(0);
  //the navbar is generated from the active categories/subcategories
  categories = signal<ICategory[]>([]);
  subCategories = signal<ISubCategory[]>([]);
  menuOpen = signal(false);

  //theme state lives in ThemeService (persisted, applied on <html>)
  get theme() {
    return this._themeService.theme;
  }

  toggleTheme() {
    this._themeService.toggle();
  }

  //Escape closes the mobile menu and any focused dropdown panel
  //(blurring the link ends :focus-within for keyboard users).
  //Only elements inside this header are blurred - never outside inputs.
  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeMenu();
    const headerEl = this._elementRef.nativeElement;
    const active = document.activeElement;
    if (active instanceof HTMLElement && headerEl.contains(active)) {
      active.blur();
    }
  }

  ngOnInit(): void {
    this._authService.returnUserData().subscribe({
      next: (data) => {
        if (data) {
          this.name.set(data);
          this.isAdmin.set(this._authService.checkIfLoginWithRole() === 'admin');
        } else {
          this.name.set('');
          this.isAdmin.set(false);
        }
      },
    });
    this._cartService.returnCartCount().subscribe({
      next: (count: number) => this.cartCount.set(count),
    });
    this._categoryService.getAllCategories().subscribe({
      //the server already filters deleted/inactive ones (M1)
      next: (res) => this.categories.set(res.data),
      error: (err) => console.log(err),
    });
    this._subCategoryService.getAllSubCategories().subscribe({
      next: (res) => this.subCategories.set(res.data),
      error: (err) => console.log(err),
    });
  }

  subCategoriesOf(categoryId: string) {
    return this.subCategories().filter((s) => s.category === categoryId);
  }

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  logout() {
    this._authService.logout();
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { CartService } from '../../../core/services/cart-service';
import { CategoryService } from '../../../core/services/category-service';
import { SubCategoryService } from '../../../core/services/subCategory-service';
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
  ) {
    //apply the persisted theme before first paint (storage may be unavailable)
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') this.theme.set(saved);
    } catch {
      //keep the default light theme
    }
    document.documentElement.setAttribute('data-theme', this.theme());
  }
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  name = signal(''); //if name exists then there's someonelogged in and if not then not
  isAdmin = signal(false);
  cartCount = signal(0);
  //the navbar is generated from the active categories/subcategories
  categories = signal<ICategory[]>([]);
  subCategories = signal<ISubCategory[]>([]);
  theme = signal<'light' | 'dark'>('light');
  menuOpen = signal(false);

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

  toggleTheme() {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      //storage unavailable - the theme still applies for this session
    }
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

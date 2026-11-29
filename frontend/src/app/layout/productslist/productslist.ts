import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { ProductService } from '../../core/services/product-service';
import { IProduct } from '../../core/models/product.model';
import { Product } from './product/product';
import { CategoryService } from '../../core/services/category-service';
import { SubCategoryService } from '../../core/services/subCategory-service';
import { ICategory } from '../../core/models/category.model';
import { ISubCategory } from '../../core/models/subCategory.model';

type Availability = 'all' | 'in' | 'out';
type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

@Component({
  imports: [Product, ReactiveFormsModule],
  selector: 'app-productslist',
  styleUrl: './productslist.css',
  templateUrl: './productslist.html',
})
export class Productslist implements OnInit {
  constructor(
    private _productService: ProductService,
    private _categoryService: CategoryService,
    private _subCategoryService: SubCategoryService,
    private _activeRoute: ActivatedRoute,
    private _router: Router,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  myProducts = signal<IProduct[]>([]);
  categories = signal<ICategory[]>([]);
  subCategories = signal<ISubCategory[]>([]);
  selectedCategory = signal('');
  selectedSubCategory = signal('');
  priceMin = signal<number | null>(null);
  priceMax = signal<number | null>(null);
  availability = signal<Availability>('all');
  sort = signal<SortKey>('featured');
  searchTerm = signal(''); //from ?q=, filters by name (case-insensitive)
  filtersOpen = signal(false); //mobile filter panel
  productsLoaded = signal(false);

  filters = new FormGroup({
    category: new FormControl(''),
    subCategory: new FormControl(''),
    priceMin: new FormControl(''),
    priceMax: new FormControl(''),
    availability: new FormControl<Availability>('all'),
    sort: new FormControl<SortKey>('featured'),
  });

  ngOnInit(): void {
    this.filters.valueChanges.subscribe((v) => {
      this.selectedCategory.set(v.category || '');
      this.selectedSubCategory.set(v.subCategory || '');
      this.priceMin.set(this.toPrice(v.priceMin));
      this.priceMax.set(this.toPrice(v.priceMax));
      this.availability.set(v.availability || 'all');
      this.sort.set(v.sort || 'featured');
    });
    //arriving from the navbar/categories/hero passes ?category=&subCategory=&q=;
    //subscribe (not snapshot) so param changes while on this page re-filter.
    //category/subCategory only patch when the params actually changed, so
    //editing or clearing ?q= never resets filters chosen in the panel
    let prevCategory: string | null = null;
    let prevSubCategory: string | null = null;
    this._activeRoute.queryParamMap.subscribe((params) => {
      this.searchTerm.set(params.get('q') || '');
      const category = params.get('category');
      const subCategory = params.get('subCategory');
      if (category !== prevCategory || subCategory !== prevSubCategory) {
        prevCategory = category;
        prevSubCategory = subCategory;
        this.filters.patchValue({
          category: category || '',
          subCategory: subCategory || '',
        });
      }
    });
    this._productService.getAllProducts().subscribe({
      next: (res) => {
        //the server already filters deleted/inactive ones (M1)
        this.myProducts.set(res.data);
        this.productsLoaded.set(true);
      },
      error: () => this.productsLoaded.set(true),
    });
    this._categoryService.getAllCategories().subscribe({
      next: (res) => this.categories.set(res.data),
      error: (err) => console.log(err),
    });
    this._subCategoryService.getAllSubCategories().subscribe({
      next: (res) => this.subCategories.set(res.data),
      error: (err) => console.log(err),
    });
  }

  private toPrice(value: string | null | undefined): number | null {
    const n = Number(value);
    return value !== null && value !== '' && Number.isFinite(n) && n >= 0
      ? n
      : null;
  }

  subCategoriesOfSelectedCategory() {
    if (!this.selectedCategory()) return [];
    return this.subCategories().filter(
      (s) => s.category === this.selectedCategory(),
    );
  }

  onCategoryChange() {
    //a subcategory of another category may no longer apply
    if (
      this.selectedSubCategory() &&
      !this.subCategoriesOfSelectedCategory().some(
        (s) => s._id === this.selectedSubCategory(),
      )
    ) {
      this.filters.patchValue({ subCategory: '' });
    }
  }

  clearFilters() {
    this.filters.patchValue({
      category: '',
      subCategory: '',
      priceMin: '',
      priceMax: '',
      availability: 'all',
      sort: 'featured',
    });
  }

  //remove ?q= from the URL (the queryParamMap subscription updates the signal)
  clearSearch() {
    this._router.navigate([], {
      relativeTo: this._activeRoute,
      queryParams: { q: null },
      queryParamsHandling: 'merge',
    });
  }

  toggleFilters() {
    this.filtersOpen.update((open) => !open);
  }

  //all filtering and sorting is client-side over the one loaded list
  readonly filteredProducts = computed(() => {
    let products = this.myProducts();

    const category = this.selectedCategory();
    if (category) {
      products = products.filter((p) => p.category === category);
    }

    const sub = this.selectedSubCategory();
    if (sub) {
      products = products.filter((p) => (p.subCategory || []).includes(sub));
    }

    const q = this.searchTerm().trim().toLowerCase();
    if (q) {
      products = products.filter((p) => p.name.toLowerCase().includes(q));
    }

    const min = this.priceMin();
    if (min !== null) products = products.filter((p) => p.price >= min);
    const max = this.priceMax();
    if (max !== null) products = products.filter((p) => p.price <= max);

    const availability = this.availability();
    if (availability === 'in') products = products.filter((p) => p.stock > 0);
    else if (availability === 'out')
      products = products.filter((p) => p.stock === 0);

    const sort = this.sort();
    if (sort === 'price-asc')
      products = [...products].sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc')
      products = [...products].sort((a, b) => b.price - a.price);
    else if (sort === 'name-asc')
      products = [...products].sort((a, b) => a.name.localeCompare(b.name));
    // 'featured' keeps the server order

    return products;
  });
}

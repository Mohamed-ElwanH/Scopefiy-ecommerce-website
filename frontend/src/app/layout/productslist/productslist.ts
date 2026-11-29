import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product-service';
import { IProduct } from '../../core/models/product.model';
import { Product } from './product/product';
import { CategoryService } from '../../core/services/category-service';
import { SubCategoryService } from '../../core/services/subCategory-service';
import { ICategory } from '../../core/models/category.model';
import { ISubCategory } from '../../core/models/subCategory.model';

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
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  myProducts = signal<IProduct[]>([]);
  categories = signal<ICategory[]>([]);
  subCategories = signal<ISubCategory[]>([]);
  selectedCategory = signal('');
  selectedSubCategory = signal('');
  filters = new FormGroup({
    category: new FormControl(''),
    subCategory: new FormControl(''),
  });

  ngOnInit(): void {
    this.filters.valueChanges.subscribe((v) => {
      this.selectedCategory.set(v.category || '');
      this.selectedSubCategory.set(v.subCategory || '');
    });
    //arriving from the navbar/categories page passes ?category=&subCategory=;
    //subscribe (not snapshot) so switching categories in the navbar while
    //already on this page re-filters
    this._activeRoute.queryParamMap.subscribe((params) => {
      this.filters.setValue({
        category: params.get('category') || '',
        subCategory: params.get('subCategory') || '',
      });
    });
    this._productService.getAllProducts().subscribe({
      next: (res) => {
        //the server already filters deleted/inactive ones (M1)
        this.myProducts.set(res.data);
      },
      error: (err) => console.log(err),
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
      this.selectedSubCategory.set('');
      this.filters.patchValue({ subCategory: '' });
    }
  }

  filteredProducts(): IProduct[] {
    let products = this.myProducts();
    if (this.selectedCategory()) {
      products = products.filter(
        (p) => p.category === this.selectedCategory(),
      );
    }
    if (this.selectedSubCategory()) {
      products = products.filter((p) =>
        (p.subCategory || []).includes(this.selectedSubCategory()),
      );
    }
    return products;
  }
}

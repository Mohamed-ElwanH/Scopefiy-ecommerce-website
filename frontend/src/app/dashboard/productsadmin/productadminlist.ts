import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product-service';
import { CategoryService } from '../../core/services/category-service';
import { IProduct } from '../../core/models/product.model';
import { ICategory } from '../../core/models/category.model';
import { environment } from '../../../enviroments/env';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-productadminlist',
  styleUrl: './productadminlist.css',
  templateUrl: './productadminlist.html',
})
export class Productadminlist implements OnInit {
  constructor(
    private _productService: ProductService,
    private _categoryService: CategoryService,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  products = signal<IProduct[]>([]);
  categories = signal<ICategory[]>([]);
  errorMessage = signal('');
  successMessage = signal('');
  staticURL = environment.staticURL;

  ngOnInit(): void {
    this.load();
    this._categoryService.getAllCategoriesAdmin().subscribe({
      next: (res) => this.categories.set(res.data),
      error: (err) => console.log(err),
    });
  }

  load() {
    //admin list: unfiltered so deleted/inactive products stay manageable
    this._productService.getAllProductsAdmin().subscribe({
      next: (res) => this.products.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  categoryName(categoryId: string) {
    const category = this.categories().find((c) => c._id === categoryId);
    return category ? category.name : categoryId;
  }

  firstImage(product: IProduct) {
    return product.images && product.images.length
      ? this.staticURL + product.images[0]
      : '';
  }

  deleteProduct(product: IProduct) {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (!confirm(`Delete product "${product.name}"? (soft delete)`)) return;
    this._productService.deleteProduct(product._id).subscribe({
      next: (res) => {
        this.successMessage.set(res.message);
        this.load();
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }
}

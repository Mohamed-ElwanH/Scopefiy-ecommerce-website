import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product-service';
import { IProduct } from '../../core/models/product.model';
import { Product } from '../productslist/product/product';
import { TestimonialService } from '../../core/services/testimonial-service';
import { ITestimonial } from '../../core/models/testimonial.model';
import { CategoryService } from '../../core/services/category-service';
import { ICategory } from '../../core/models/category.model';

@Component({
  imports: [Product, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  constructor(
    private _productService: ProductService,
    private _testimonialService: TestimonialService,
    private _categoryService: CategoryService,
    private _router: Router,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  topSales = signal<IProduct[]>([]);
  newArrivals = signal<IProduct[]>([]);
  testimonials = signal<ITestimonial[]>([]);
  categories = signal<ICategory[]>([]);
  searchQuery = signal('');
  //loaded flags: skeletons only until the request settles (next OR error)
  topSalesLoaded = signal(false);
  newArrivalsLoaded = signal(false);
  testimonialsLoaded = signal(false);

  ngOnInit(): void {
    this._productService.getAllProducts().subscribe({
      next: (res) => {
        //the server already filters deleted/inactive ones (M1)
        const visible = res.data;
        this.topSales.set(visible.filter((p) => p.isTopSale).slice(0, 4));
        this.newArrivals.set(visible.filter((p) => p.isNewArrival).slice(0, 4));
        this.topSalesLoaded.set(true);
        this.newArrivalsLoaded.set(true);
      },
      error: () => {
        this.topSalesLoaded.set(true);
        this.newArrivalsLoaded.set(true);
      },
    });
    this._testimonialService.getApprovedTestimonials().subscribe({
      next: (res) => this.testimonials.set(res.data.slice(0, 3)),
      error: () => this.testimonialsLoaded.set(true),
      complete: () => this.testimonialsLoaded.set(true),
    });
    this._categoryService.getAllCategories().subscribe({
      next: (res) => this.categories.set(res.data),
      error: (err) => console.log(err),
    });
  }

  //square search button: /products-list?q=<text>
  search() {
    const q = this.searchQuery().trim();
    this._router.navigate(['/products-list'], q ? { queryParams: { q } } : {});
  }
}

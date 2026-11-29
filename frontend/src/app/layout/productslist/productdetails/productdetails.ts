import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product-service';
import { IProduct } from '../../../core/models/product.model';
import { environment } from '../../../../enviroments/env';
import { CartService } from '../../../core/services/cart-service';
import { DecimalPipe } from '@angular/common';
import { Product } from '../product/product';
import { getApiError } from '../../../core/utils/get-api-error';

@Component({
  imports: [RouterLink, DecimalPipe, Product],
  selector: 'app-productdetails',
  styleUrl: './productdetails.css',
  templateUrl: './productdetails.html',
})
export class Productdetails implements OnInit {
  constructor(
    private _activeRoute: ActivatedRoute,
    private _productService: ProductService,
    private _cartService: CartService,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  myProduct = signal<IProduct | null>(null);
  relatedProducts = signal<IProduct[]>([]);
  staticURL = environment.staticURL;
  quantity = signal(1);
  cartMessage = signal('');
  added = signal(false);
  adding = signal(false);
  loadingRelated = signal(false);
  selectedImage = signal(0);
  firstParamEmission = true;

  ngOnInit(): void {
    this.myProduct.set(this._activeRoute.snapshot.data['myProductResponse'].data);
    this.loadRelated();
    //route params reuse the component, so refetch on slug change
    this._activeRoute.paramMap.subscribe((params) => {
      if (this.firstParamEmission) {
        this.firstParamEmission = false;
        return;
      }
      const slug = params.get('slug');
      if (!slug) return;
      this.quantity.set(1);
      this.added.set(false);
      this.cartMessage.set('');
      this.selectedImage.set(0);
      this._productService.getProductBySlug(slug).subscribe({
        next: (res) => {
          this.myProduct.set(res.data);
          this.loadRelated();
        },
        //null shows the template's "Product not found" state
        error: () => this.myProduct.set(null),
      });
    });
  }

  onQuantityChange(e: Event) {
    //clamp to a whole number within [1, stock]
    const stock = this.myProduct()?.stock ?? 1;
    let qty = Math.floor(Number((e.target as HTMLInputElement).value));
    if (!Number.isFinite(qty) || qty < 1) qty = 1;
    if (qty > stock) qty = stock;
    this.quantity.set(qty);
    (e.target as HTMLInputElement).value = String(qty);
  }

  //stepper: same clamp bounds as the manual input
  dec() {
    this.quantity.set(Math.max(1, this.quantity() - 1));
  }

  inc() {
    const stock = this.myProduct()?.stock ?? 1;
    this.quantity.set(Math.min(stock, this.quantity() + 1));
  }

  //gallery: the selected image with fallback to the first
  images(): string[] {
    return this.myProduct()?.images || [];
  }

  mainImage(): string {
    const imgs = this.images();
    const src = imgs[this.selectedImage()] || imgs[0] || '';
    return src ? this.staticURL + src : '';
  }

  setImage(index: number) {
    this.selectedImage.set(index);
  }

  firstImage(product: IProduct) {
    return product.images && product.images.length
      ? this.staticURL + product.images[0]
      : '';
  }

  //related: same category, excluding the shown product
  private loadRelated() {
    const current = this.myProduct();
    if (!current) return;
    this.loadingRelated.set(true);
    this._productService.getAllProducts().subscribe({
      next: (res) => {
        this.relatedProducts.set(
          res.data
            .filter(
              (p) =>
                p._id !== current._id &&
                p.category === current.category &&
                p.isActive &&
                !p.isDeleted,
            )
            .slice(0, 4),
        );
        this.loadingRelated.set(false);
      },
      error: () => this.loadingRelated.set(false),
    });
  }

  addToCart() {
    if (!this.myProduct() || this.adding()) return;
    this.added.set(false);
    this.adding.set(true);
    this._cartService
      .addItem(this.myProduct()!, this.quantity())
      .subscribe({
        next: () => {
          this.adding.set(false);
          this.added.set(true);
        },
        error: (err) => {
          this.adding.set(false);
          this.cartMessage.set(getApiError(err));
        },
      });
  }
}

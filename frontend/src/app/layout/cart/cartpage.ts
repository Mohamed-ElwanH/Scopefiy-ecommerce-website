import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart-service';
import { AuthService } from '../../core/services/auth-service';
import { ICartItem, IGuestCartItem } from '../../core/models/cart.model';
import { environment } from '../../../enviroments/env';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-cartpage',
  styleUrl: './cartpage.css',
  templateUrl: './cartpage.html',
})
export class Cartpage implements OnInit {
  constructor(
    private _cartService: CartService,
    private _authService: AuthService,
  ) {}
  isLoggedIn = false;
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  items = signal<ICartItem[]>([]); //server cart rows (product populated)
  guestItems = signal<IGuestCartItem[]>([]); //localStorage cart rows
  staticURL = environment.staticURL;
  errorMessage = signal('');

  ngOnInit(): void {
    //validates expiry - an expired token must not hit the server cart
    this.isLoggedIn = this._authService.checkIfLoginWithRole() !== '';
    if (this.isLoggedIn) {
      this.loadCart();
    } else {
      this.guestItems.set(this._cartService.getGuestCart());
    }
  }

  loadCart() {
    this._cartService.getCart().subscribe({
      next: (res) => this.items.set(res.data.items || []),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  //items whose price is unchanged: these proceed to checkout automatically
  get readyItems(): ICartItem[] {
    return this.items().filter((i) => !i.isPriceChanged);
  }

  //items whose price changed since they were added: held back until confirmed
  get priceChangedItems(): ICartItem[] {
    return this.items().filter((i) => i.isPriceChanged);
  }

  readyTotal(): number {
    return this.readyItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  guestTotal(): number {
    return this.guestItems().reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  productImage(item: ICartItem) {
    const images = item.product?.images;
    return images && images.length ? this.staticURL + images[0] : '';
  }

  changeQuantity(item: ICartItem, e: Event) {
    this.errorMessage.set('');
    const input = e.target as HTMLInputElement;
    let raw = Number(input.value);
    //whole numbers only; snap the input back on invalid values
    if (!Number.isInteger(raw) || raw < 1) {
      this.errorMessage.set('Quantity must be a whole number of at least 1');
      input.value = String(item.quantity);
      return;
    }
    //clamp to available stock (product is populated)
    if (item.product && raw > item.product.stock) {
      this.errorMessage.set(`Only ${item.product.stock} in stock`);
      input.value = String(item.product.stock);
      raw = item.product.stock;
    }
    if (raw === item.quantity) return;
    item.quantity = raw;
    this._cartService
      .updateItemQuantity(item.product._id, item.quantity)
      .subscribe({
        next: () => this.loadCart(),
        error: (err) => this.errorMessage.set(getApiError(err)),
      });
  }

  changeGuestQuantity(item: IGuestCartItem, e: Event) {
    this.errorMessage.set('');
    const input = e.target as HTMLInputElement;
    const raw = Number(input.value);
    if (!Number.isInteger(raw) || raw < 1) {
      this.errorMessage.set('Quantity must be a whole number of at least 1');
      input.value = String(item.quantity);
      return;
    }
    if (raw === item.quantity) return;
    item.quantity = raw;
    this._cartService.updateItemQuantity(item.productId, item.quantity);
    this.guestItems.set(this._cartService.getGuestCart());
  }

  remove(item: ICartItem) {
    this._cartService.removeItem(item.product._id).subscribe({
      next: () => this.loadCart(),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  removeGuest(item: IGuestCartItem) {
    this._cartService.removeItem(item.productId);
    this.guestItems.set(this._cartService.getGuestCart());
  }

  //the server kept the old price after an admin changed it;
  //confirming accepts the new price for that item
  confirmPrice(item: ICartItem) {
    this._cartService.confirmPriceChange(item.product._id).subscribe({
      next: () => this.loadCart(),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }
}

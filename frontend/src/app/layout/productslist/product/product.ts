import { Component, Input } from '@angular/core';
import { IProduct } from '../../../core/models/product.model';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { imageUrl } from '../../../shared/utils/image-url';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-product',
  styleUrl: './product.css',
  templateUrl: './product.html',
})
export class Product {
  @Input() myProduct!: IProduct;

  firstImage(product: IProduct) {
    return imageUrl(product.images && product.images.length ? product.images[0] : '');
  }
}

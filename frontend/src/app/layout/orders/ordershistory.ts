import { Component, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order-service';
import { IOrder, orderProductName } from '../../core/models/order.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink],
  selector: 'app-ordershistory',
  styleUrl: './ordershistory.css',
  templateUrl: './ordershistory.html',
})
export class Ordershistory implements OnInit {
  constructor(private _orderService: OrderService) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  orders = signal<IOrder[]>([]);
  errorMessage = signal('');

  ngOnInit(): void {
    this.load();
  }

  load() {
    this._orderService.getUserOrdersHistory().subscribe({
      next: (res) => this.orders.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  productName = orderProductName;

  canCancel(order: IOrder) {
    return order.status === 'pending' || order.status === 'in progress';
  }

  cancelOrder(order: IOrder) {
    this.errorMessage.set('');
    if (!confirm('Cancel this order?')) return;
    this._orderService.cancelOrder(order._id).subscribe({
      next: (res) => {
        this.orders.update((list) =>
          list.map((o) =>
            o._id === order._id ? { ...o, status: res.data.status } : o,
          ),
        );
      },
      //a failed cancel may mean the order changed server-side (race 409) -
      //re-sync the list so the shown status is the real one
      error: (err) => {
        this.errorMessage.set(getApiError(err));
        this.load();
      },
    });
  }
}

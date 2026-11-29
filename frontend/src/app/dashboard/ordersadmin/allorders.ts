import { Component, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order-service';
import {
  IOrder,
  TOrderStatus,
  ORDER_STATUSES,
  orderProductName,
} from '../../core/models/order.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule],
  selector: 'app-allorders',
  styleUrl: './allorders.css',
  templateUrl: './allorders.html',
})
export class Allorders implements OnInit {
  constructor(private _orderService: OrderService) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  orders = signal<IOrder[]>([]);
  statuses: TOrderStatus[] = ORDER_STATUSES;
  filterCtrl = new FormControl('');
  statusFilter = signal('');
  errorMessage = signal('');
  successMessage = signal('');

  ngOnInit(): void {
    this.filterCtrl.valueChanges.subscribe((v) => this.statusFilter.set(v || ''));
    this.load();
  }

  load() {
    this._orderService.getAllOrdersHistory().subscribe({
      next: (res) => this.orders.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  productName = orderProductName;

  filteredOrders(): IOrder[] {
    const status = this.statusFilter();
    if (!status) return this.orders();
    return this.orders().filter((o) => o.status === status);
  }

  onStatusChange(order: IOrder, e: Event) {
    order.status = (e.target as HTMLSelectElement).value as TOrderStatus;
    this.errorMessage.set('');
    this.successMessage.set('');
    this._orderService.updateOrderStatus(order._id, order.status).subscribe({
      next: (res) => {
        this.successMessage.set(res.message);
      },
      error: (err) => {
        this.errorMessage.set(getApiError(err));
        this.load(); //restore the real status
      },
    });
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user-service';
import { IAddress } from '../../core/models/address.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-account',
  styleUrl: './account.css',
  templateUrl: './account.html',
})
export class Account implements OnInit {
  constructor(private _userService: UserService) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  userName = signal('');
  userEmail = signal('');
  userRole = signal('');
  addresses = signal<IAddress[]>([]);
  errorMessage = signal('');
  successMessage = signal('');

  addForm = new FormGroup({
    title: new FormControl(''),
    street: new FormControl(''),
    city: new FormControl(''),
    area: new FormControl(''),
    building: new FormControl(''),
    floor: new FormControl(''),
    apartment: new FormControl(''),
    notes: new FormControl(''),
    isDefault: new FormControl(false),
  });
  editingId = signal<string | null>(null);
  editForm = new FormGroup({
    title: new FormControl(''),
    street: new FormControl(''),
    city: new FormControl(''),
    area: new FormControl(''),
    building: new FormControl(''),
    floor: new FormControl(''),
    apartment: new FormControl(''),
    notes: new FormControl(''),
    isDefault: new FormControl(false),
  });

  ngOnInit(): void {
    this._userService.getMe().subscribe({
      next: (res) => {
        this.userName.set(res.data.name);
        this.userEmail.set(res.data.email || '');
        this.userRole.set(res.data.role);
        this.addresses.set(res.data.addresses || []);
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  addAddress() {
    this.errorMessage.set('');
    this.successMessage.set('');
    this._userService.addAddress(this.addForm.value as IAddress).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.successMessage.set(res.message);
        this.addForm.setValue({
          title: '',
          street: '',
          city: '',
          area: '',
          building: '',
          floor: '',
          apartment: '',
          notes: '',
          isDefault: false,
        });
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  startEdit(address: IAddress) {
    this.editingId.set(address._id);
    this.editForm.setValue({
      title: address.title,
      street: address.street || '',
      city: address.city,
      area: address.area || '',
      building: address.building || '',
      floor: address.floor || '',
      apartment: address.apartment || '',
      notes: address.notes || '',
      isDefault: !!address.isDefault,
    });
  }

  cancelEdit() {
    this.editingId.set(null);
  }

  saveEdit() {
    if (!this.editingId()) return;
    this.errorMessage.set('');
    const id = this.editingId()!;
    this._userService
      .updateAddress(id, this.editForm.value as IAddress)
      .subscribe({
        next: (res) => {
          //update returns the single address - patch it into the list
          this.addresses.update((list) =>
            list.map((a) => (a._id === id ? res.data : a)),
          );
          this.successMessage.set(res.message);
          this.cancelEdit();
        },
        error: (err) => this.errorMessage.set(getApiError(err)),
      });
  }

  deleteAddress(address: IAddress) {
    this.errorMessage.set('');
    if (!confirm(`Delete address "${address.title}"?`)) return;
    this._userService.deleteAddress(address._id).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.successMessage.set(res.message);
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  setDefault(address: IAddress) {
    this.errorMessage.set('');
    this._userService.setDefaultAddress(address._id).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.successMessage.set(res.message);
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }
}

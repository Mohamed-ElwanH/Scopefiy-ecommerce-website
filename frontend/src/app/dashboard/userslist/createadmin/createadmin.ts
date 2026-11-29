import { Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../core/services/user-service';
import { ICreateUserData } from '../../../core/models/user.model';
import { getApiError } from '../../../core/utils/get-api-error';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-createadmin',
  styleUrl: './createadmin.css',
  templateUrl: './createadmin.html',
})
export class Createadmin {
  constructor(private _userService: UserService) {}
  adminForm = new FormGroup({
    name: new FormControl('', Validators.required),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]),
    gender: new FormControl('male'),
  });
  successMessage = signal('');
  errorMessage = signal('');
  submitting = signal(false);

  submit() {
    this.successMessage.set('');
    this.errorMessage.set('');
    if (this.adminForm.invalid) {
      this.errorMessage.set(
        'Name is required and the password must be at least 8 characters',
      );
      return;
    }
    this.submitting.set(true);
    //POST /user/admin (createUser would create a plain 'user' role account)
    this._userService
      .createAdmin(this.adminForm.value as ICreateUserData)
      .subscribe({
        next: (res) => {
          this.successMessage.set(res.message);
          this.submitting.set(false);
          this.adminForm.setValue({ name: '', password: '', gender: 'male' });
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(getApiError(err));
        },
      });
  }
}

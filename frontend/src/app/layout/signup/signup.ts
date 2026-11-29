import { Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ICanComponentDeactivate } from '../../core/models/canComponentDeactivate.model';
import { UserService } from '../../core/services/user-service';
import { ICreateUserData } from '../../core/models/user.model';
import { Router, RouterLink } from '@angular/router';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-signup',
  styleUrl: './signup.css',
  templateUrl: './signup.html',
})
export class Signup implements ICanComponentDeactivate {
  constructor(
    private _userService: UserService,
    private _router: Router,
  ) {}
  canDeactivate(): boolean | Promise<boolean> {
    if (this.myForm.dirty) {
      return confirm('Are you sure you you want to leave without saving');
    }
    return true;
  }
  myForm = new FormGroup({
    name: new FormControl('', Validators.required),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]),
    gender: new FormControl<'male' | 'female'>('male'),
  });
  successMessage = signal('');
  errorMessage = signal('');
  submitting = signal(false);
  onSubmit() {
    this.successMessage.set('');
    this.errorMessage.set('');
    if (this.myForm.invalid) {
      this.errorMessage.set(
        'Name is required and the password must be at least 8 characters',
      );
      return;
    }
    this.submitting.set(true);
    this._userService
      .createUser(this.myForm.value as ICreateUserData)
      .subscribe({
        next: (res) => {
          this.successMessage.set(res.message);
          this.submitting.set(false);
          this.myForm.markAsPristine();
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(getApiError(err));
        },
      });
  }
  goToLogin() {
    this._router.navigate(['/login']);
  }
}

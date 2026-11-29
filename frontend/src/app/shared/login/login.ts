import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ILoginData } from '../../core/models/auth.model';
import { CartService } from '../../core/services/cart-service';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  constructor(
    private _authService: AuthService,
    private _cartService: CartService,
    private _router: Router,
  ) {}

  errorMessage = signal('');
  submitting = signal(false);

  loginForm = new FormGroup({
    name: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });
  login() {
    this.errorMessage.set('');
    if (this.loginForm.invalid) {
      this.errorMessage.set('Enter your username and password');
      return;
    }
    this.submitting.set(true);
    this._authService.login(this.loginForm.value as ILoginData).subscribe({
      next: () => {
        //keep the button disabled until the guest cart merge finishes
        this._cartService.mergeGuestCart().subscribe({
          next: () => this.afterLogin(),
          //merge failure: the service only clears the guest cart on success,
          //so it stays in localStorage; show the message briefly, then move on
          error: () => {
            this.errorMessage.set(
              'Logged in, but your saved cart could not be merged - it was kept and will be merged on your next login',
            );
            setTimeout(() => this.afterLogin(), 3000);
          },
        });
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(getApiError(err));
      },
    });
  }
  private afterLogin() {
    this.submitting.set(false);
    if (this._authService.checkIfLoginWithRole() === 'admin') {
      this._router.navigate(['/dashboard']);
    } else {
      this._router.navigate(['/']);
    }
  }
}

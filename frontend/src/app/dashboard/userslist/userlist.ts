import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user-service';
import { IUser } from '../../core/models/user.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-userlist',
  styleUrl: './userlist.css',
  templateUrl: './userlist.html',
})
export class Userlist implements OnInit {
  constructor(private _userService: UserService) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  users = signal<IUser[]>([]);
  errorMessage = signal('');
  successMessage = signal('');

  ngOnInit(): void {
    this._userService.getAllUsers().subscribe({
      next: (res) => this.users.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  //ban/unban - blocked users cannot place orders
  toggleBlock(user: IUser) {
    this.errorMessage.set('');
    this.successMessage.set('');
    const blocking = !user.isBlocked;
    if (
      !confirm(
        blocking
          ? `Block "${user.name}" from placing orders?`
          : `Unblock "${user.name}"?`,
      )
    ) {
      return;
    }
    this._userService.setUserBlocked(user._id, blocking).subscribe({
      next: (res) => {
        this.successMessage.set(res.message);
        this.users.update((list) =>
          list.map((u) =>
            u._id === user._id ? { ...u, isBlocked: res.data.isBlocked } : u,
          ),
        );
      },
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }
}

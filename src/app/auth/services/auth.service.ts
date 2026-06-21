import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

export interface AuthUser {
  email: string;
  name: string;
}

interface StoredUser {
  email: string;
  name: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersKey = 'titansv1-auth-users';
  private readonly activeUserKey = 'titansv1-auth-active';
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.loadActiveUser());

  currentUser$ = this.currentUserSubject.asObservable();
  isAuthenticated$ = this.currentUser$.pipe(map((user) => user !== null));

  login(email: string, password: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.loadUsers().find(
      (entry) => entry.email === normalizedEmail && entry.password === password.trim()
    );

    if (!user) {
      return false;
    }

    const authUser: AuthUser = {
      email: user.email,
      name: user.name,
    };

    this.currentUserSubject.next(authUser);
    this.saveActiveUser(authUser);
    return true;
  }

  register(email: string, password: string, name: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const users = this.loadUsers();

    if (!normalizedEmail || !password.trim() || !name.trim()) {
      return false;
    }

    if (users.some((entry) => entry.email === normalizedEmail)) {
      return false;
    }

    const newUser: StoredUser = {
      email: normalizedEmail,
      name: name.trim(),
      password: password.trim(),
    };

    users.push(newUser);
    this.saveUsers(users);

    const authUser: AuthUser = {
      email: newUser.email,
      name: newUser.name,
    };

    this.currentUserSubject.next(authUser);
    this.saveActiveUser(authUser);
    return true;
  }

  logout(): void {
    this.currentUserSubject.next(null);
    this.saveActiveUser(null);
  }

  private loadUsers(): StoredUser[] {
    const raw = localStorage.getItem(this.usersKey);
    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as StoredUser[];
    } catch {
      return [];
    }
  }

  private saveUsers(users: StoredUser[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  private loadActiveUser(): AuthUser | null {
    const raw = localStorage.getItem(this.activeUserKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  private saveActiveUser(user: AuthUser | null): void {
    if (user) {
      localStorage.setItem(this.activeUserKey, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.activeUserKey);
    }
  }
}

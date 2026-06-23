import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CartItem {
  id: number;
  title: string;
  price: string;
  label: string;
  colorClass: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  // Tasa de cambio USD -> COP (debe coincidir con cop.pipe.ts)
  private readonly rateCOP = 4100;

  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cartItems$: Observable<CartItem[]> = this.cartItems.asObservable();

  addToCart(item: CartItem) {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find((i: CartItem) => i.id === item.id);

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      currentItems.push(item);
    }

    this.cartItems.next([...currentItems]);
  }

  removeFromCart(id: number) {
    const currentItems = this.cartItems.value.filter((item: CartItem) => item.id !== id);
    this.cartItems.next(currentItems);
  }

  updateQuantity(id: number, quantity: number) {
    if (quantity > 0) {
      const currentItems = this.cartItems.value;
      const item = currentItems.find((i: CartItem) => i.id === id);
      if (item) {
        item.quantity = quantity;
        this.cartItems.next([...currentItems]);
      }
    }
  }

  getCartTotal(): number {
    return this.cartItems.value.reduce((total: number, item: CartItem) => {
      const price = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0;
      return total + price * item.quantity;
    }, 0);
  }

  // Total convertido a pesos colombianos
  getCartTotalCOP(): number {
    return Math.round(this.getCartTotal() * this.rateCOP);
  }

  getCartItemCount(): Observable<number> {
    return new Observable((observer) => {
      this.cartItems$.subscribe((items: CartItem[]) => {
        observer.next(items.length);
      });
    });
  }

  clearCart() {
    this.cartItems.next([]);
  }
}
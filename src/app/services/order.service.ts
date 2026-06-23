import { Injectable } from '@angular/core';
import { CartItem } from './cart.service';

export interface Order {
  orderNumber: string;
  date: string;
  total: string;
  metodoPago: string;
  items: CartItem[];
  envio?: {
    departamento: string;
    ciudad: string;
    direccion: string;
    telefono: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private key(email: string): string {
    return 'titansv1-orders-' + email;
  }

  saveOrder(email: string, order: Order): void {
    const orders = this.getOrders(email);
    orders.unshift(order);
    localStorage.setItem(this.key(email), JSON.stringify(orders));
  }

  getOrders(email: string): Order[] {
    const raw = localStorage.getItem(this.key(email));
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as Order[];
    } catch {
      return [];
    }
  }
}
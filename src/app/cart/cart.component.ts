import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  isOpen = false;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.cartService.cartItems$.subscribe((items: CartItem[]) => {
      this.cartItems = items;
    });
  }

  toggleCart() {
    this.isOpen = !this.isOpen;
  }

  closeCart() {
    this.isOpen = false;
  }

  removeItem(id: number) {
    this.cartService.removeFromCart(id);
  }

  updateQuantity(id: number, quantity: number) {
    if (quantity > 0) {
      this.cartService.updateQuantity(id, quantity);
    }
  }

  getTotal() {
    return this.cartService.getCartTotal().toFixed(2);
  }

  getSubtotal() {
    return this.getTotal();
  }
}

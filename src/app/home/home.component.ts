import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { CartService, CartItem } from '../services/cart.service';

interface Product {
  id: number;
  title: string;
  category: string;
  badge?: string;
  price: string;
  oldPrice?: string;
  rating: string;
  reviews: string;
  stock: string;
  label: string;
  colorClass: string;
  description: string;
  features: string[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CartComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  categories = ['Todos', 'Consolas', 'Controles', 'Accesorios', 'Tarjetas Regalo', 'Videojuegos'];
  sortOptions = [
    { value: 'name', label: 'Nombre A-Z' },
    { value: 'price', label: 'Precio' },
  ];

  selectedProduct: Product | null = null;
  quantity = 1;

  products: Product[] = [
    {
      id: 1,
      title: 'Audífonos Gamer Inalámbricos',
      category: 'Controles',
      badge: 'OFERTA',
      price: '$89.99',
      oldPrice: '$119.99',
      rating: '4.5',
      reviews: '1876',
      stock: '14 en stock',
      label: 'Multi-plataforma',
      colorClass: 'card-1',
      description: 'Audífonos gaming inalámbricos con sonido envolvente 7.1 virtual, micrófono con cancelación de ruido y RGB personalizable. Compatibles con PS5, Xbox, PC y Switch. Batería de 20 horas continuas.',
      features: [
        'Sonido 7.1 Virtual',
        'Micrófono con ANC',
        'RGB personalizable',
        'Batería 20h',
        'Multi-plataforma'
      ]
    },
    {
      id: 2,
      title: 'Base de Carga para PS5',
      category: 'Accesorios',
      price: '$29.99',
      rating: '4.4',
      reviews: '654',
      stock: '20 en stock',
      label: 'PlayStation',
      colorClass: 'card-2',
      description: 'Base de carga rápida para controladores PS5 DualSense. Diseño compacto con LED indicador de estado y protección de sobrecarga.',
      features: [
        'Carga rápida',
        'LED indicador',
        'Protección sobrecarga',
        'Diseño compacto',
        'Garantía 2 años'
      ]
    },
    {
      id: 3,
      title: 'Call of Duty: Black Ops 7',
      category: 'Videojuegos',
      badge: 'NUEVO',
      price: '$69.99',
      rating: '4.5',
      reviews: '9823',
      stock: '38 en stock',
      label: 'Multi-plataforma',
      colorClass: 'card-3',
      description: 'El último título de la franquicia Call of Duty con campaña épica, multijugador adictivo y modo zombies mejorado. Compatible con todas las consolas modernas.',
      features: [
        'Campaña completa',
        'Multijugador en línea',
        'Modo zombies',
        'Gráficos ultra HD',
        'Soporte 4K'
      ]
    },
  ];

  constructor(private cartService: CartService) {}

  openProduct(product: Product) {
    this.selectedProduct = product;
    this.quantity = 1;
  }

  closeModal() {
    this.selectedProduct = null;
  }

  addToCart() {
    if (this.selectedProduct) {
      const cartItem: CartItem = {
        id: this.selectedProduct.id,
        title: this.selectedProduct.title,
        price: this.selectedProduct.price,
        label: this.selectedProduct.label,
        colorClass: this.selectedProduct.colorClass,
        quantity: this.quantity,
      };
      this.cartService.addToCart(cartItem);
      this.closeModal();
    }
  }

  increaseQty() {
    this.quantity++;
  }

  decreaseQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }
}

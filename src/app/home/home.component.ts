import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { CartService, CartItem } from '../services/cart.service';
import { SupabaseService } from '../services/supabase.service';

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
export class HomeComponent implements OnInit {
  categories = ['Todos', 'Consolas', 'Controles', 'Accesorios', 'Tarjetas Regalo', 'Videojuegos'];
  sortOptions = [
    { value: 'name', label: 'Nombre A-Z' },
    { value: 'price', label: 'Precio' },
  ];

  selectedProduct: Product | null = null;
  quantity = 1;
  selectedCategory = 'Todos';
  searchTerm = '';

  // Productos cargados desde Supabase
  products: Product[] = [];
  loading = true;

  constructor(private cartService: CartService, private supabase: SupabaseService) {}

  get filteredProducts(): Product[] {
    const normalizedTerm = this.searchTerm.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory = this.selectedCategory === 'Todos' || product.category === this.selectedCategory;
      const matchesSearch = !normalizedTerm || [
        product.title,
        product.category,
        product.description,
        product.label
      ].some((field) => field?.toLowerCase().includes(normalizedTerm));
      return matchesCategory && matchesSearch;
    });
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
  }

  setSearchTerm(event: Event) {
    const input = event.target as HTMLInputElement | null;
    this.searchTerm = input?.value ?? '';
  }

  ngOnInit(): void {
    // Si prefieres mantener los productos en local como fallback, puedes
    // comentar la llamada a Supabase y usar el arreglo `products` definido.
    this.loadProductsFromSupabase();
  }

  async loadProductsFromSupabase() {
    this.loading = true;
    try {
      const data = await this.supabase.getProducts();
      if (Array.isArray(data) && data.length) {
        // Mapear campos si es necesario para mantener la interfaz local
        this.products = data.map((p: any) => ({
          id: p.id,
          title: p.title || p.name,
          category: p.category,
          badge: p.badge,
          price: p.price,
          oldPrice: p.old_price || p.oldPrice,
          rating: p.rating ? String(p.rating) : '0',
          reviews: p.reviews ? String(p.reviews) : '0',
          stock: p.stock || 'Disponible',
          label: p.label,
          colorClass: p.color_class || 'card-1',
          description: p.description,
          features: p.features || []
        }));
      } else {
        this.products = [];
        console.warn('No se encontraron productos en Supabase.');
      }
    } catch (err) {
      console.error('Error cargando productos desde Supabase', err);
      this.products = [];
    } finally {
      this.loading = false;
    }
  }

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

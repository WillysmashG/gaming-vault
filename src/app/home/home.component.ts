import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { CartService, CartItem } from '../services/cart.service';
import { SupabaseService } from '../services/supabase.service';
import { Observable } from 'rxjs';
import { AuthService, AuthUser } from '../auth/services/auth.service';
import { CopPipe } from '../pipes/cop.pipe';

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
  imageUrl?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CartComponent, CopPipe],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  categories = ['Todos', 'Consolas', 'Controles', 'Accesorios', 'Tarjetas Regalo', 'Videojuegos'];

  // Imágenes por ID de producto (archivos en public/productos/)
  imagenesPorProducto: { [key: number]: string } = {
    1: 'productos/audifonos-gamer-inalambricos.png',
    2: 'productos/base-de-carga-para-ps5.png',
    3: 'productos/call-of-duty-black-ops-7.jpg',
    7: 'productos/consola-playstation-5-slim.png',
    8: 'productos/consola-xbox-series-x.png',
    9: 'productos/consola-nintendo-switch-2.png',
    10: 'productos/consola-xbox-series-s.png',
    11: 'productos/steam-deck-oled.png',
    12: 'productos/control-inalambrico-xbox-serie.png',
    13: 'productos/control-dualsense-ps5.png',
    14: 'productos/control-pro-nintendo-switch.png',
    15: 'productos/control-inalambrico-generico-m.png',
    16: 'productos/volante-de-carreras-con-pedale.png',
    17: 'productos/base-de-carga-para-ps5.png',
    18: 'productos/funda-protectora-para-switch.png',
    19: 'productos/disco-duro-externo-gaming-2tb.png',
    20: 'productos/silla-gamer-ergonomica.png',
    21: 'productos/microfono-usb-para-streaming.png',
    22: 'productos/tarjeta-regalo-playstation-sto.png',
    23: 'productos/tarjeta-regalo-xbox-25.png',
    24: 'productos/tarjeta-regalo-nintendo-eshop-.png',
    25: 'productos/tarjeta-regalo-steam-20.png',
    26: 'productos/tarjeta-regalo-xbox-game-pass-.png',
    28: 'productos/the-legend-of-zelda-echoes-of-.jpg',
    29: 'productos/spider-man-2.jpg',
    30: 'productos/fifa-26.jpg',
    31: 'productos/elden-ring-shadow-of-the-erdtr.jpg',
  };
  sortOptions = [
    { value: 'name', label: 'Nombre A-Z' },
    { value: 'price', label: 'Precio: menor a mayor' },
    { value: 'price-desc', label: 'Precio: mayor a menor' },
    { value: 'rating', label: 'Mejor calificados' },
  ];

  selectedProduct: Product | null = null;
  quantity = 1;
  selectedCategory = 'Todos';
  searchTerm = '';
  selectedSort = 'name';

  // Filtros de búsqueda avanzada
  showFilters = false;
  precioMin: number | null = null;
  precioMax: number | null = null;
  ratingMin = 0;
  soloOfertas = false;

  // Productos cargados desde Supabase
  products: Product[] = [];
  loading = true;
  currentUser$!: Observable<AuthUser | null>;

  constructor(
    private cartService: CartService,
    private supabase: SupabaseService,
    private authService: AuthService
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  cerrarSesion() {
    this.authService.logout();
  }

  private parsePrice(price: string): number {
    return parseFloat(price.replace(/[^0-9.]/g, '')) || 0;
  }
  private readonly rateCOP = 4100;

  private parsePriceCOP(price: string): number {
    return Math.round(this.parsePrice(price) * this.rateCOP);
  }
  get filteredProducts(): Product[] {
    const normalizedTerm = this.searchTerm.trim().toLowerCase();

    let result = this.products.filter((product) => {
      const matchesCategory = this.selectedCategory === 'Todos' || product.category === this.selectedCategory;
      const matchesSearch = !normalizedTerm || [
        product.title,
        product.category,
        product.description,
        product.label
      ].some((field) => field?.toLowerCase().includes(normalizedTerm));

      const price = this.parsePriceCOP(product.price);
      const matchesMin = this.precioMin == null || price >= this.precioMin;
      const matchesMax = this.precioMax == null || price <= this.precioMax;
      const matchesRating = !this.ratingMin || parseFloat(product.rating) >= this.ratingMin;
      const matchesOferta = !this.soloOfertas || !!product.oldPrice || product.badge === 'OFERTA';

      return matchesCategory && matchesSearch && matchesMin && matchesMax && matchesRating && matchesOferta;
    });

    // Ordenamiento
    if (this.selectedSort === 'price') {
      result = [...result].sort((a, b) => this.parsePrice(a.price) - this.parsePrice(b.price));
    } else if (this.selectedSort === 'price-desc') {
      result = [...result].sort((a, b) => this.parsePrice(b.price) - this.parsePrice(a.price));
    } else if (this.selectedSort === 'rating') {
      result = [...result].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    } else {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  limpiarFiltros() {
    this.precioMin = null;
    this.precioMax = null;
    this.ratingMin = 0;
    this.soloOfertas = false;
    this.selectedCategory = 'Todos';
    this.searchTerm = '';
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
  }

  setSearchTerm(event: Event) {
    const input = event.target as HTMLInputElement | null;
    this.searchTerm = input?.value ?? '';
  }

  ngOnInit(): void {
    this.loadProductsFromSupabase();
  }

  async loadProductsFromSupabase() {
    this.loading = true;
    try {
      const data = await this.supabase.getProducts();
      if (Array.isArray(data) && data.length) {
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
          imageUrl: this.imagenesPorProducto[p.id] || '',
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
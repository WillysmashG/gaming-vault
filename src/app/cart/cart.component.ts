import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../services/cart.service';
import { AuthService, AuthUser } from '../auth/services/auth.service';
import { OrderService, Order } from '../services/order.service';
import { CopPipe } from '../pipes/cop.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, CopPipe],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  isOpen = false;

  // Etapas: 'carrito' | 'pago' | 'exito' | 'historial'
  etapa: 'carrito' | 'pago' | 'exito' | 'historial' = 'carrito';

  metodoPago = '';
  checkoutError = '';

  // PSE
  pseBanco = '';
  pseTipoPersona = 'natural';
  bancos = ['Bancolombia', 'Davivienda', 'BBVA', 'Banco de Bogotá', 'Nequi', 'Banco de Occidente', 'Scotiabank Colpatria'];

  // Tarjeta
  tarjetaNumero = '';
  tarjetaNombre = '';
  tarjetaVence = '';
  tarjetaCvv = '';

  // Datos de envío
  envioDepartamento = '';
  envioCiudad = '';
  envioDireccion = '';
  envioTelefono = '';

  departamentos: { [key: string]: string[] } = {
    'Cundinamarca': ['Bogotá', 'Soacha', 'Chía', 'Zipaquirá', 'Facatativá', 'Fusagasugá'],
    'Antioquia': ['Medellín', 'Bello', 'Itagüí', 'Envigado', 'Rionegro', 'Apartadó'],
    'Valle del Cauca': ['Cali', 'Palmira', 'Buenaventura', 'Tuluá', 'Cartago'],
    'Atlántico': ['Barranquilla', 'Soledad', 'Malambo', 'Sabanalarga'],
    'Bolívar': ['Cartagena', 'Magangué', 'Turbaco'],
    'Santander': ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta'],
    'Risaralda': ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal'],
    'Caldas': ['Manizales', 'La Dorada', 'Chinchiná'],
    'Norte de Santander': ['Cúcuta', 'Ocaña', 'Pamplona'],
    'Nariño': ['Pasto', 'Ipiales', 'Tumaco'],
  };

  // Orden y historial
  orderNumber = '';
  orderTotal = '';
  historial: Order[] = [];

  currentUser: AuthUser | null = null;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService
  ) {}

  ngOnInit() {
    this.cartService.cartItems$.subscribe((items: CartItem[]) => {
      this.cartItems = items;
    });
    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });
  }

  toggleCart() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.etapa = 'carrito';
      this.checkoutError = '';
    }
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
    return this.cartService.getCartTotalCOP().toLocaleString('es-CO');
  }

  getSubtotal() {
    return this.getTotal();
  }

  get listaDepartamentos(): string[] {
    return Object.keys(this.departamentos);
  }

  get ciudadesDisponibles(): string[] {
    return this.envioDepartamento ? this.departamentos[this.envioDepartamento] : [];
  }

  onDepartamentoChange() {
    this.envioCiudad = '';
  }

  irAPago() {
    this.checkoutError = '';
    if (this.cartItems.length === 0) {
      return;
    }
    if (!this.currentUser) {
      this.checkoutError = 'Debes iniciar sesión para finalizar la compra.';
      return;
    }
    this.etapa = 'pago';
  }

  seleccionarMetodo(metodo: string) {
    this.metodoPago = metodo;
    this.checkoutError = '';
  }

  confirmarPago() {
    this.checkoutError = '';

    if (!this.envioDepartamento || !this.envioCiudad || !this.envioDireccion.trim() || !this.envioTelefono.trim()) {
      this.checkoutError = 'Completa todos los datos de envío.';
      return;
    }

    if (!this.metodoPago) {
      this.checkoutError = 'Selecciona un medio de pago.';
      return;
    }
    if (this.metodoPago === 'pse' && !this.pseBanco) {
      this.checkoutError = 'Selecciona tu banco para pagar con PSE.';
      return;
    }
    if (this.metodoPago === 'tarjeta') {
      const numero = this.tarjetaNumero.replace(/\s/g, '');
      if (numero.length < 16 || !this.tarjetaNombre || !this.tarjetaVence || this.tarjetaCvv.length < 3) {
        this.checkoutError = 'Completa todos los datos de la tarjeta.';
        return;
      }
    }

    // Guarda el pedido en el historial del usuario ANTES de vaciar el carrito
    this.orderNumber = 'GV-' + Math.floor(100000 + Math.random() * 900000);
    this.orderTotal = this.getTotal();

    if (this.currentUser) {
      const pedido: Order = {
        orderNumber: this.orderNumber,
        date: new Date().toLocaleString('es-CO'),
        total: this.orderTotal,
        metodoPago: this.metodoPago,
        items: [...this.cartItems],
        envio: {
          departamento: this.envioDepartamento,
          ciudad: this.envioCiudad,
          direccion: this.envioDireccion,
          telefono: this.envioTelefono,
        },
      };
      this.orderService.saveOrder(this.currentUser.email, pedido);
    }

    this.etapa = 'exito';
    this.cartService.clearCart();
  }

  verHistorial() {
    if (this.currentUser) {
      this.historial = this.orderService.getOrders(this.currentUser.email);
    } else {
      this.historial = [];
      this.checkoutError = 'Inicia sesión para ver tus compras.';
      return;
    }
    this.etapa = 'historial';
  }

  volverAlCarrito() {
    this.etapa = 'carrito';
    this.checkoutError = '';
  }

  seguirComprando() {
    this.etapa = 'carrito';
    this.metodoPago = '';
    this.pseBanco = '';
    this.tarjetaNumero = '';
    this.tarjetaNombre = '';
    this.tarjetaVence = '';
    this.tarjetaCvv = '';
    this.checkoutError = '';
    this.envioDepartamento = '';
    this.envioCiudad = '';
    this.envioDireccion = '';
    this.envioTelefono = '';
    this.isOpen = false;
  }
}
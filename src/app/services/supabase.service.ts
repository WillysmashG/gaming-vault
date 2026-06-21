import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  async getProducts(): Promise<any[]> {
    const { data, error } = await this.supabase.from('products').select('*');
    if (error) {
      console.error('Supabase getProducts error', error);
      throw error;
    }
    return (data || []) as any[];
  }

  async addProduct(product: any) {
    const { data, error } = await this.supabase.from('products').insert([product]);
    if (error) {
      console.error('Supabase addProduct error', error);
      throw error;
    }
    return data;
  }
}

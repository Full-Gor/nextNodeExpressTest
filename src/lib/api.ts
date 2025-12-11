const API_URL = '/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return this.token || localStorage.getItem('token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Une erreur est survenue');
    }

    return data;
  }

  // Auth
  async register(username: string, password: string) {
    return this.request<{ token: string; user: { id: number; username: string; role: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async login(username: string, password: string) {
    return this.request<{ token: string; user: { id: number; username: string; role: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getMe() {
    return this.request<{ user: { id: number; username: string; role: string } }>('/auth/me');
  }

  // Products
  async getProducts(params?: { category?: number; search?: string; limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());
    const query = searchParams.toString();
    return this.request<{ products: any[]; total: number }>(`/products${query ? `?${query}` : ''}`);
  }

  async getProduct(id: number) {
    return this.request<any>(`/products/${id}`);
  }

  async createProduct(data: any) {
    return this.request<any>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: number, data: any) {
    return this.request<any>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: number) {
    return this.request<any>(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Categories
  async getCategories() {
    return this.request<any[]>('/categories');
  }

  async getCategory(id: number) {
    return this.request<any>(`/categories/${id}`);
  }

  async createCategory(data: any) {
    return this.request<any>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: number, data: any) {
    return this.request<any>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: number) {
    return this.request<any>(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Cart
  async getCart() {
    return this.request<{ items: any[]; total: number }>('/cart');
  }

  async addToCart(product_id: number, quantity: number = 1) {
    return this.request<{ items: any[]; total: number; message: string }>('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ product_id, quantity }),
    });
  }

  async updateCartItem(product_id: number, quantity: number) {
    return this.request<{ items: any[]; total: number }>('/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ product_id, quantity }),
    });
  }

  async removeFromCart(product_id: number) {
    return this.request<{ items: any[]; total: number; message: string }>(`/cart/remove/${product_id}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    return this.request<{ items: any[]; total: number; message: string }>('/cart/clear', {
      method: 'DELETE',
    });
  }

  async checkout() {
    return this.request<{ message: string; orderId: number; total: number }>('/cart/checkout', {
      method: 'POST',
    });
  }

  // Favorites
  async getFavorites() {
    return this.request<any[]>('/favorites');
  }

  async addToFavorites(product_id: number) {
    return this.request<{ message: string }>('/favorites/add', {
      method: 'POST',
      body: JSON.stringify({ product_id }),
    });
  }

  async removeFromFavorites(product_id: number) {
    return this.request<{ message: string }>(`/favorites/remove/${product_id}`, {
      method: 'DELETE',
    });
  }

  async checkFavorite(product_id: number) {
    return this.request<{ isFavorite: boolean }>(`/favorites/check/${product_id}`);
  }

  // Orders
  async getMyOrders() {
    return this.request<any[]>('/orders/my-orders');
  }

  async getAllOrders() {
    return this.request<any[]>('/orders/all');
  }

  async updateOrderStatus(id: number, status: string) {
    return this.request<any>(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Contact
  async sendContact(data: { name: string; email?: string; subject: string; message: string }) {
    return this.request<{ message: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getContacts() {
    return this.request<any[]>('/contact/all');
  }

  async markContactRead(id: number) {
    return this.request<any>(`/contact/${id}/read`, {
      method: 'PUT',
    });
  }

  async deleteContact(id: number) {
    return this.request<any>(`/contact/${id}`, {
      method: 'DELETE',
    });
  }

  // Admin
  async getAdminStats() {
    return this.request<any>('/admin/stats');
  }

  async getUsers() {
    return this.request<any[]>('/admin/users');
  }

  async updateUserRole(id: number, role: string) {
    return this.request<any>(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async deleteUser(id: number) {
    return this.request<any>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  async resetUserPassword(id: number, password: string) {
    return this.request<any>(`/admin/users/${id}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({ password }),
    });
  }
}

export const api = new ApiClient();

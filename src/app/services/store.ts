import {isPlatformBrowser} from '@angular/common';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {INITIAL_STORE_STATE} from '../data/seed-data';
import {
  CustomerEnquiry,
  CustomerTestimonial,
  GalleryItem,
  HomepageBanner,
  JewelleryCategory,
  JewelleryProduct,
  PublicStoreState,
  StoreInfo,
} from '../models/store.models';

const ADMIN_TOKEN_KEY = 'ubj_admin_token';

@Injectable({providedIn: 'root'})
export class StoreService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly categories = signal<JewelleryCategory[]>(INITIAL_STORE_STATE.categories);
  readonly products = signal<JewelleryProduct[]>(INITIAL_STORE_STATE.products);
  readonly banners = signal<HomepageBanner[]>(INITIAL_STORE_STATE.banners);
  readonly gallery = signal<GalleryItem[]>(INITIAL_STORE_STATE.gallery);
  readonly testimonials = signal<CustomerTestimonial[]>(INITIAL_STORE_STATE.testimonials);
  readonly storeInfo = signal<StoreInfo>(INITIAL_STORE_STATE.storeInfo);
  readonly loading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

  readonly adminToken = signal<string | null>(null);
  readonly isAdminAuthenticated = computed(() => Boolean(this.adminToken()));
  readonly enquiries = signal<CustomerEnquiry[]>([]);

  readonly activeBanner = computed(() => {
    const all = this.banners();
    return all.find((b) => b.active) || all[0] || null;
  });

  readonly featuredProducts = computed(() =>
    this.products().filter((p) => p.isFeatured && p.available),
  );

  readonly bestSellerProducts = computed(() =>
    this.products().filter((p) => p.isBestSeller && p.available),
  );

  constructor() {
    if (this.isBrowser) {
      const saved = sessionStorage.getItem(ADMIN_TOKEN_KEY);
      if (saved) {
        this.adminToken.set(saved);
        void this.verifyAdminSession();
      }
    }
    void this.refreshStore();
  }

  async refreshStore(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await firstValueFrom(this.http.get<PublicStoreState>('/api/store'));
      this.categories.set(data.categories);
      this.products.set(data.products);
      this.banners.set(data.banners);
      this.gallery.set(data.gallery);
      this.testimonials.set(data.testimonials);
      this.storeInfo.set(data.storeInfo);
    } catch {
      // Fallback safely to initial seed data if SSR or offline
    } finally {
      this.loading.set(false);
    }
  }

  getCategoryBySlug(slug: string): JewelleryCategory | undefined {
    return this.categories().find((c) => c.slug === slug);
  }

  getCategoryName(slug: string): string {
    return this.getCategoryBySlug(slug)?.name || 'Jewellery';
  }

  getProductsByCategory(slug: string): JewelleryProduct[] {
    if (!slug || slug === 'all') {
      return this.products();
    }
    return this.products().filter(
      (p) => p.categorySlug === slug || p.secondaryCategories.includes(slug),
    );
  }

  getProductById(id: string): JewelleryProduct | undefined {
    return this.products().find((p) => p.id === id);
  }

  getRelatedProducts(product: JewelleryProduct, limitCount = 3): JewelleryProduct[] {
    return this.products()
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.categorySlug === product.categorySlug ||
            p.secondaryCategories.some((c) => product.secondaryCategories.includes(c))),
      )
      .slice(0, limitCount);
  }

  buildWhatsAppUrl(customMessage?: string): string {
    const info = this.storeInfo();
    const digits = info.whatsappNumber.replace(/\D/g, '') || '919762971896';
    const text =
      customMessage ||
      `Namaste Uttambhagya Jewellers, I would like to enquire about your jewellery collection.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  async submitEnquiry(payload: {
    name: string;
    phone: string;
    email?: string;
    productId?: string;
    productName?: string;
    message: string;
  }): Promise<{success: boolean; enquiryId: string}> {
    return firstValueFrom(
      this.http.post<{success: boolean; enquiryId: string}>('/api/enquiries', payload),
    );
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.adminToken();
    return new HttpHeaders(token ? {Authorization: `Bearer ${token}`} : {});
  }

  async loginAdmin(passcode: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{token: string; expiresAt: number}>('/api/admin/login', {passcode}),
    );
    this.adminToken.set(res.token);
    if (this.isBrowser) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
    }
    await this.loadEnquiries();
  }

  logoutAdmin(): void {
    this.adminToken.set(null);
    this.enquiries.set([]);
    if (this.isBrowser) {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  }

  async verifyAdminSession(): Promise<void> {
    if (!this.adminToken()) return;
    try {
      await firstValueFrom(
        this.http.get('/api/admin/verify', {headers: this.getAuthHeaders()}),
      );
      await this.loadEnquiries();
    } catch {
      this.logoutAdmin();
    }
  }

  async changePasscode(newPasscode: string): Promise<void> {
    await firstValueFrom(
      this.http.post(
        '/api/admin/change-passcode',
        {newPasscode},
        {headers: this.getAuthHeaders()},
      ),
    );
  }

  async uploadImage(file: File): Promise<string> {
    const base64Data = await this.fileToBase64(file);
    const res = await firstValueFrom(
      this.http.post<{url: string}>(
        '/api/admin/upload',
        {
          filename: file.name,
          mimeType: file.type,
          base64Data,
        },
        {headers: this.getAuthHeaders()},
      ),
    );
    return res.url;
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Could not read selected image file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  }

  async createProduct(product: Omit<JewelleryProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<JewelleryProduct> {
    const created = await firstValueFrom(
      this.http.post<JewelleryProduct>('/api/admin/products', product, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.products.update((list) => [created, ...list]);
    return created;
  }

  async updateProduct(id: string, patch: Partial<JewelleryProduct>): Promise<JewelleryProduct> {
    const updated = await firstValueFrom(
      this.http.put<JewelleryProduct>(`/api/admin/products/${id}`, patch, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.products.update((list) => list.map((p) => (p.id === id ? updated : p)));
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/admin/products/${id}`, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.products.update((list) => list.filter((p) => p.id !== id));
  }

  async createBanner(banner: Omit<HomepageBanner, 'id' | 'createdAt'>): Promise<HomepageBanner> {
    const created = await firstValueFrom(
      this.http.post<HomepageBanner>('/api/admin/banners', banner, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.banners.update((list) => [created, ...list]);
    return created;
  }

  async updateBanner(id: string, patch: Partial<HomepageBanner>): Promise<HomepageBanner> {
    const updated = await firstValueFrom(
      this.http.put<HomepageBanner>(`/api/admin/banners/${id}`, patch, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.banners.update((list) => list.map((b) => (b.id === id ? updated : b)));
    return updated;
  }

  async deleteBanner(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/admin/banners/${id}`, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.banners.update((list) => list.filter((b) => b.id !== id));
  }

  async createGalleryItem(item: Omit<GalleryItem, 'id' | 'createdAt'>): Promise<GalleryItem> {
    const created = await firstValueFrom(
      this.http.post<GalleryItem>('/api/admin/gallery', item, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.gallery.update((list) => [created, ...list]);
    return created;
  }

  async deleteGalleryItem(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/admin/gallery/${id}`, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.gallery.update((list) => list.filter((g) => g.id !== id));
  }

  async createTestimonial(
    item: Omit<CustomerTestimonial, 'id' | 'createdAt'>,
  ): Promise<CustomerTestimonial> {
    const created = await firstValueFrom(
      this.http.post<CustomerTestimonial>('/api/admin/testimonials', item, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.testimonials.update((list) => [created, ...list]);
    return created;
  }

  async deleteTestimonial(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/admin/testimonials/${id}`, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.testimonials.update((list) => list.filter((t) => t.id !== id));
  }

  async updateStoreInfo(info: StoreInfo): Promise<StoreInfo> {
    const updated = await firstValueFrom(
      this.http.put<StoreInfo>('/api/admin/store-info', info, {
        headers: this.getAuthHeaders(),
      }),
    );
    this.storeInfo.set(updated);
    return updated;
  }

  async loadEnquiries(): Promise<void> {
    if (!this.adminToken()) return;
    const list = await firstValueFrom(
      this.http.get<CustomerEnquiry[]>('/api/admin/enquiries', {
        headers: this.getAuthHeaders(),
      }),
    );
    this.enquiries.set(list);
  }

  async updateEnquiryStatus(
    id: string,
    status: 'new' | 'contacted' | 'resolved',
  ): Promise<void> {
    const updated = await firstValueFrom(
      this.http.patch<CustomerEnquiry>(
        `/api/admin/enquiries/${id}`,
        {status},
        {headers: this.getAuthHeaders()},
      ),
    );
    this.enquiries.update((list) => list.map((e) => (e.id === id ? updated : e)));
  }
}

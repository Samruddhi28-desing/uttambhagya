import {HttpClient} from '@angular/common/http';
import {computed, inject, Injectable, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {INITIAL_STORE_STATE} from '../data/seed-data';
import {
  CustomerTestimonial,
  GalleryItem,
  GoogleReviewsResponse,
  HomepageBanner,
  JewelleryCategory,
  JewelleryProduct,
  PublicStoreState,
  StoreInfo,
} from '../models/store.models';

@Injectable({providedIn: 'root'})
export class StoreService {
  private readonly http = inject(HttpClient);

  readonly categories = signal<JewelleryCategory[]>(INITIAL_STORE_STATE.categories);
  readonly products = signal<JewelleryProduct[]>(INITIAL_STORE_STATE.products);
  readonly banners = signal<HomepageBanner[]>(INITIAL_STORE_STATE.banners);
  readonly gallery = signal<GalleryItem[]>(INITIAL_STORE_STATE.gallery);
  readonly testimonials = signal<CustomerTestimonial[]>(INITIAL_STORE_STATE.testimonials);
  readonly storeInfo = signal<StoreInfo>(INITIAL_STORE_STATE.storeInfo);
  readonly loading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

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

  async fetchGoogleReviews(): Promise<GoogleReviewsResponse> {
    return firstValueFrom(this.http.get<GoogleReviewsResponse>('/api/google-reviews'));
  }
}

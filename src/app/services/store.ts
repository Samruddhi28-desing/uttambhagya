import {isPlatformBrowser} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {
  computed,
  inject,
  Injectable,
  makeStateKey,
  PLATFORM_ID,
  REQUEST_CONTEXT,
  signal,
  TransferState,
} from '@angular/core';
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

const GOOGLE_REVIEWS_STATE_KEY = makeStateKey<GoogleReviewsResponse | null>('ubj-google-reviews');

interface SsrRequestContext {
  googleReviews?: GoogleReviewsResponse;
}

@Injectable({providedIn: 'root'})
export class StoreService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transferState = inject(TransferState);
  private readonly requestContext = inject(REQUEST_CONTEXT, {optional: true}) as SsrRequestContext | null;
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly categories = signal<JewelleryCategory[]>(INITIAL_STORE_STATE.categories);
  readonly products = signal<JewelleryProduct[]>(INITIAL_STORE_STATE.products);
  readonly banners = signal<HomepageBanner[]>(INITIAL_STORE_STATE.banners);
  readonly gallery = signal<GalleryItem[]>(INITIAL_STORE_STATE.gallery);
  readonly testimonials = signal<CustomerTestimonial[]>(INITIAL_STORE_STATE.testimonials);
  readonly storeInfo = signal<StoreInfo>(INITIAL_STORE_STATE.storeInfo);
  readonly loading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly googleReviewsState = signal<GoogleReviewsResponse | null>(null);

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
    this.hydrateGoogleReviewsFromContext();
    if (this.isBrowser) {
      void this.refreshStore();
    }
  }

  private hydrateGoogleReviewsFromContext(): void {
    const fromServer = this.requestContext?.googleReviews;
    if (fromServer) {
      this.googleReviewsState.set(fromServer);
      this.syncLocationFromGoogle(fromServer);
      this.transferState.set(GOOGLE_REVIEWS_STATE_KEY, fromServer);
      return;
    }

    if (this.transferState.hasKey(GOOGLE_REVIEWS_STATE_KEY)) {
      const transferred = this.transferState.get(GOOGLE_REVIEWS_STATE_KEY, null);
      this.transferState.remove(GOOGLE_REVIEWS_STATE_KEY);
      if (transferred) {
        this.googleReviewsState.set(transferred);
        this.syncLocationFromGoogle(transferred);
      }
    }
  }

  private syncLocationFromGoogle(data: GoogleReviewsResponse): void {
    const loc = data.location;
    if (
      loc &&
      typeof loc.latitude === 'number' &&
      Number.isFinite(loc.latitude) &&
      typeof loc.longitude === 'number' &&
      Number.isFinite(loc.longitude)
    ) {
      this.storeInfo.update((info) => ({
        ...info,
        mapLat: Number(loc.latitude.toFixed(6)),
        mapLng: Number(loc.longitude.toFixed(6)),
      }));
    }
  }

  async refreshStore(): Promise<void> {
    if (!this.isBrowser) return;
    this.loading.set(true);
    try {
      const data = await firstValueFrom(this.http.get<PublicStoreState>('/api/store'));
      this.categories.set(data.categories);
      this.products.set(data.products);
      this.banners.set(data.banners);
      this.gallery.set(data.gallery);
      this.testimonials.set(data.testimonials);
      const currentGoogle = this.googleReviewsState();
      this.storeInfo.set(data.storeInfo);
      if (currentGoogle) {
        this.syncLocationFromGoogle(currentGoogle);
      }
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

  async fetchGoogleReviews(forceRefresh = false): Promise<GoogleReviewsResponse> {
    const existing = this.googleReviewsState();
    if (!forceRefresh && existing && (existing.available || existing.location)) {
      return existing;
    }
    if (!this.isBrowser) {
      return (
        existing || {
          available: false,
          reason: 'error',
          googleMapsUri: this.storeInfo().mapUrl || 'https://share.google/JYOWfkQmNNIbPhpCI',
          reviews: [],
        }
      );
    }
    const data = await firstValueFrom(this.http.get<GoogleReviewsResponse>('/api/google-reviews'));
    this.googleReviewsState.set(data);
    this.syncLocationFromGoogle(data);
    return data;
  }
}

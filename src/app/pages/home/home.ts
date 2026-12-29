import {isPlatformBrowser} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {animate, stagger} from 'motion';
import {CategoryMotif} from '../../components/category-motif/category-motif';
import {ProductCard} from '../../components/product-card/product-card';
import {ShowroomMap} from '../../components/showroom-map/showroom-map';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatIconModule, CategoryMotif, ProductCard, ShowroomMap, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Hero Section -->
    <section class="relative overflow-hidden bg-[#0F2420] text-[#F4F6F3]">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div #heroGrid class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <!-- Left Editorial Column -->
          <div class="lg:col-span-6 flex flex-col justify-center">
            <p class="hero-stagger text-xs uppercase tracking-[0.22em] text-[#BA9449] font-medium">
              {{ store.storeInfo().brandName }} · Manchar, Pune
            </p>
            <div class="hero-rule mt-3 h-px w-20 bg-[#BA9449]/75 origin-left"></div>
            <h1 class="hero-stagger mt-4 font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white text-balance">
              {{ activeHeroTitle() }}
            </h1>
            <p class="hero-stagger mt-5 text-base sm:text-lg leading-relaxed text-[#F4F6F3]/80 max-w-xl">
              {{ activeHeroSubtitle() }}
            </p>
            <p class="hero-stagger mt-3 font-editorial italic text-xl text-[#DBC187]">
              "{{ store.storeInfo().tagline }}"
            </p>

            <div class="hero-stagger mt-8 flex flex-wrap items-center gap-4">
              <a
                [routerLink]="activeHeroLink()"
                class="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold bg-[#BA9449] text-[#0F2420] hover:bg-[#DBC187] transition-colors whitespace-nowrap shrink-0 gold-shimmer-btn"
              >
                <span>{{ activeHeroCta() }}</span>
                <mat-icon class="!text-[18px]">arrow_forward</mat-icon>
              </a>
              <a
                routerLink="/contact"
                class="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#BA9449]/50 text-[#F4F6F3] hover:border-[#BA9449] hover:text-[#DBC187] transition-colors whitespace-nowrap shrink-0"
              >
                <mat-icon class="!text-[18px]">location_on</mat-icon>
                <span>Visit Showroom</span>
              </a>
            </div>

            <div class="hero-stagger mt-10 pt-6 border-t border-white/12 grid grid-cols-3 gap-6 text-xs">
              <div>
                <p class="text-[#BA9449] font-semibold uppercase tracking-wider">Purity</p>
                <p class="mt-1 text-[#F4F6F3]/80">916 BIS Hallmarked</p>
              </div>
              <div>
                <p class="text-[#BA9449] font-semibold uppercase tracking-wider">Exchange</p>
                <p class="mt-1 text-[#F4F6F3]/80">Zero Deduction Promise</p>
              </div>
              <div>
                <p class="text-[#BA9449] font-semibold uppercase tracking-wider">Savings</p>
                <p class="mt-1 text-[#F4F6F3]/80">Suvarna Vruddhi 12+1</p>
              </div>
            </div>
          </div>

          <!-- Right Photographic Showcase -->
          <div class="lg:col-span-6 relative min-h-[380px] lg:min-h-[520px] flex items-stretch">
            <div class="hero-frame relative w-full h-full overflow-hidden border border-[#BA9449]/35 bg-[#0B1C19]">
              <img
                [src]="activeHeroImage()"
                [alt]="activeHeroTitle()"
                referrerpolicy="no-referrer"
                class="hero-aperture-img h-full w-full object-cover object-center"
              />
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091815]/75 via-transparent to-transparent"></div>
              <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p class="text-[11px] uppercase tracking-[0.2em] text-[#DBC187]">
                    {{ store.storeInfo().marathiName }}
                  </p>
                  <p class="text-sm text-white/90 mt-0.5">
                    {{ store.storeInfo().proprietorLine }}
                  </p>
                </div>
                <span class="text-xs text-[#DBC187] tabular-nums shrink-0">
                  Bazar Peth, Manchar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Shop by Category (12 Categories) -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
      <div appScrollReveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F2420]/10 pb-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Curated Departments
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
            Shop by Category
          </h2>
        </div>
        <a
          routerLink="/collections"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-[#135347] hover:text-[#0F2420] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View All Collections</span>
          <mat-icon class="!text-[18px]">arrow_forward</mat-icon>
        </a>
      </div>

      <div appScrollReveal [revealDelay]="80" class="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        @for (category of store.categories(); track category.slug) {
          <a
            [routerLink]="['/collections', category.slug]"
            class="card-silk group flex flex-col justify-between bg-white border border-[#0F2420]/10 p-5"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="h-14 w-14 shrink-0 transition-transform duration-300 group-hover:scale-105">
                <app-category-motif [motif]="category.motif" />
              </div>
              <span class="text-xs text-[#0F2420]/50 tabular-nums">
                {{ categoryProductCount(category.slug) }} items
              </span>
            </div>
            <div class="mt-5">
              <h3 class="font-editorial text-xl font-semibold text-[#0F2420] group-hover:text-[#135347] transition-colors">
                {{ category.name }}
              </h3>
              <p class="mt-1 text-xs leading-relaxed text-[#0F2420]/65 line-clamp-2">
                {{ category.subtitle }}
              </p>
            </div>
          </a>
        }
      </div>
    </section>

    <!-- Featured & Best-Selling Collection -->
    <section class="bg-white border-y border-[#0F2420]/10 py-16 lg:py-20">
      <div appScrollReveal class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              Showroom Showcase
            </p>
            <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
              {{ collectionTab() === 'featured' ? 'Featured Jewellery Collection' : 'Best-Selling Designs' }}
            </h2>
          </div>

          <div class="inline-flex items-center gap-1 p-1 bg-[#F4F6F3] border border-[#0F2420]/10 self-start">
            <button
              type="button"
              (click)="collectionTab.set('featured')"
              [class]="
                collectionTab() === 'featured'
                  ? 'px-4 py-2 text-xs font-semibold bg-[#0F2420] text-white transition-colors cursor-pointer whitespace-nowrap'
                  : 'px-4 py-2 text-xs font-medium text-[#0F2420]/70 hover:text-[#0F2420] transition-colors cursor-pointer whitespace-nowrap'
              "
            >
              Featured Collection
            </button>
            <button
              type="button"
              (click)="collectionTab.set('bestsellers')"
              [class]="
                collectionTab() === 'bestsellers'
                  ? 'px-4 py-2 text-xs font-semibold bg-[#0F2420] text-white transition-colors cursor-pointer whitespace-nowrap'
                  : 'px-4 py-2 text-xs font-medium text-[#0F2420]/70 hover:text-[#0F2420] transition-colors cursor-pointer whitespace-nowrap'
              "
            >
              Best-Selling Designs
            </button>
          </div>
        </div>

        @if (displayedShowcaseProducts().length > 0) {
          <div class="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            @for (item of displayedShowcaseProducts(); track item.id) {
              <app-product-card [product]="item" />
            }
          </div>
          <div class="mt-10 text-center">
            <a
              routerLink="/collections"
              class="inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/25 text-[#0F2420] hover:border-[#135347] hover:bg-[#135347] hover:text-white transition-colors"
            >
              <span>View All {{ store.products().length }} Showroom Designs</span>
              <mat-icon class="!text-[16px]">arrow_forward</mat-icon>
            </a>
          </div>
        } @else {
          <div class="mt-10 border border-[#0F2420]/10 bg-[#F4F6F3] p-10 text-center">
            <p class="font-editorial text-2xl text-[#0F2420]">
              New designs are being curated in our Manchar showroom.
            </p>
            <a
              routerLink="/admin"
              class="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#135347] hover:underline"
            >
              <span>Upload Jewellery Photos in Admin</span>
              <mat-icon class="!text-[16px]">arrow_forward</mat-icon>
            </a>
          </div>
        }
      </div>
    </section>

    <!-- About Our Showroom & Why Choose Us -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div appScrollReveal class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        <div class="lg:col-span-5 relative min-h-[360px]">
          <div class="h-full w-full overflow-hidden border border-[#0F2420]/12 bg-[#0F2420]">
            <img
              [src]="store.storeInfo().storefrontImage"
              alt="Uttambhagya Jewellers storefront in Manchar, Pune"
              referrerpolicy="no-referrer"
              class="h-full w-full object-cover"
            />
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col justify-center">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Why Choose Uttambhagya Jewellers
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420] text-balance">
            A Tradition of Trust in Bazar Peth, Manchar
          </h2>
          <p class="mt-4 text-base leading-relaxed text-[#0F2420]/75">
            {{ store.storeInfo().about.shopHistory }}
          </p>

          <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#0F2420]/10 pt-8">
            <div>
              <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">
                916 BIS Hallmarked Purity
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed text-[#0F2420]/70">
                Every gold ornament is hallmarked for assured purity, backed by transparent weight and billing.
              </p>
            </div>
            <div>
              <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">
                Zero Weight Deduction
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed text-[#0F2420]/70">
                Full value on gold exchange or remaking with no hidden weight cuts — honest value for every family.
              </p>
            </div>
            <div>
              <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">
                Suvarna Vruddhi Yojana
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed text-[#0F2420]/70">
                Plan your favourite jewellery effortlessly with monthly savings: 12 installments with 1 bonus installment from our showroom.
              </p>
            </div>
            <div>
              <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">
                Antique, Temple & Modern Craft
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed text-[#0F2420]/70">
                From traditional Maharashtrian bridal ensembles to sleek contemporary rings and daily wear.
              </p>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <a
              routerLink="/about"
              class="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#0F2420] text-white hover:bg-[#135347] transition-colors whitespace-nowrap"
            >
              <span>Read Our Story</span>
              <mat-icon class="!text-[18px]">arrow_forward</mat-icon>
            </a>
            <a
              [href]="whatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#0F2420]/25 text-[#0F2420] hover:border-[#135347] hover:text-[#135347] transition-colors whitespace-nowrap"
            >
              <mat-icon class="!text-[18px]">chat</mat-icon>
              <span>Ask About Suvarna Vruddhi</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Customer Testimonials -->
    <section class="bg-[#135347] text-[#F4F6F3] py-16 lg:py-20">
      <div appScrollReveal class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl">
          <p class="text-xs uppercase tracking-[0.2em] text-[#DBC187] font-medium">
            Patron Reflections
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-white">
            Cherished by Families Across Ambegaon & Pune
          </h2>
        </div>

        <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (item of store.testimonials(); track item.id) {
            <blockquote class="flex flex-col justify-between bg-[#0C3A31]/70 border border-[#BA9449]/25 p-6">
              <p class="font-editorial italic text-xl leading-relaxed text-[#F4F6F3]/95">
                "{{ item.quote }}"
              </p>
              <footer class="mt-6 pt-4 border-t border-white/10 text-xs">
                <p class="font-semibold text-[#DBC187]">{{ item.customerName }}</p>
                <p class="mt-0.5 text-[#F4F6F3]/70">
                  {{ item.location }} · {{ item.occasion }}
                </p>
              </footer>
            </blockquote>
          }
        </div>
      </div>
    </section>

    <!-- Showroom & Instagram Gallery -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
      <div appScrollReveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F2420]/10 pb-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Visual Chronicle · {{ store.storeInfo().instagramHandle }}
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
            Showroom & Instagram Gallery
          </h2>
        </div>
        <a
          [href]="store.storeInfo().instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 text-sm font-medium text-[#135347] hover:text-[#0F2420] transition-colors whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[18px]">photo_camera</mat-icon>
          <span>Follow on Instagram</span>
        </a>
      </div>

      <div appScrollReveal [revealDelay]="80" class="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        @for (photo of store.gallery(); track photo.id) {
          <button
            type="button"
            (click)="lightboxPhoto.set(photo.imageUrl)"
            class="group relative aspect-[4/3] overflow-hidden bg-[#0F2420] border border-[#0F2420]/10 text-left cursor-pointer"
          >
            <img
              [src]="photo.imageUrl"
              [alt]="photo.caption"
              referrerpolicy="no-referrer"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>
            <div class="absolute bottom-3 left-3 right-3">
              <p class="text-[11px] uppercase tracking-wider text-[#DBC187]">
                {{ photo.tag }}
              </p>
              <p class="mt-0.5 text-xs sm:text-sm font-medium text-white line-clamp-1">
                {{ photo.caption }}
              </p>
            </div>
          </button>
        }
      </div>
    </section>

    <!-- Store Location & Contact Section -->
    <section class="bg-white border-t border-[#0F2420]/10 py-16 lg:py-20">
      <div appScrollReveal class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div class="lg:col-span-5 flex flex-col justify-between bg-[#F4F6F3] border border-[#0F2420]/10 p-7 sm:p-9">
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
                Visit Our Showroom
              </p>
              <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
                Manchar, Pune
              </h2>
              <p class="mt-4 text-sm leading-relaxed text-[#0F2420]/80">
                <strong class="block text-[#0F2420]">{{ store.storeInfo().brandName }}</strong>
                {{ store.storeInfo().addressLine1 }}<br />
                {{ store.storeInfo().addressLine2 }}
              </p>
              <p class="mt-2 text-xs text-[#135347]">
                {{ store.storeInfo().marathiAddress }}
              </p>

              <div class="mt-6 space-y-3 border-t border-[#0F2420]/10 pt-6 text-sm">
                <div class="flex items-start gap-3">
                  <mat-icon class="text-[#BA9449] !text-[20px]">call</mat-icon>
                  <div class="tabular-nums">
                    @for (phone of store.storeInfo().phones; track phone) {
                      <a
                        [href]="'tel:+91' + phone"
                        class="block font-medium text-[#0F2420] hover:text-[#135347]"
                      >
                        +91 {{ phone }}
                      </a>
                    }
                  </div>
                </div>
                <div class="flex items-start gap-3">
                  <mat-icon class="text-[#BA9449] !text-[20px]">schedule</mat-icon>
                  <p class="text-[#0F2420]/80">{{ store.storeInfo().businessHours }}</p>
                </div>
              </div>
            </div>

            <div class="mt-8 flex flex-wrap gap-3">
              <a
                [href]="directionsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#0F2420] text-white hover:bg-[#135347] transition-colors whitespace-nowrap"
              >
                <mat-icon class="!text-[16px]">directions</mat-icon>
                <span>Get Directions</span>
              </a>
              <a
                [href]="whatsappHref()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors whitespace-nowrap"
              >
                <mat-icon class="!text-[16px]">chat</mat-icon>
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>

          <div class="lg:col-span-7">
            <app-showroom-map
              [lat]="store.storeInfo().mapLat"
              [lng]="store.storeInfo().mapLng"
              [label]="store.storeInfo().brandName"
              [address]="store.storeInfo().addressLine1 + ', ' + store.storeInfo().addressLine2"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Lightbox Modal -->
    @if (lightboxPhoto()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Showroom image preview"
        tabindex="0"
        class="fixed inset-0 z-50 bg-[#091815]/92 backdrop-blur-sm flex items-center justify-center p-4"
        (click)="lightboxPhoto.set(null)"
        (keydown.escape)="lightboxPhoto.set(null)"
      >
        <button
          type="button"
          (click)="lightboxPhoto.set(null); $event.stopPropagation()"
          aria-label="Close image preview"
          class="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors cursor-pointer"
        >
          <mat-icon>close</mat-icon>
        </button>
        <img
          [src]="lightboxPhoto()"
          alt="Showroom preview"
          referrerpolicy="no-referrer"
          class="animate-modal max-h-[88vh] max-w-[92vw] object-contain border border-[#BA9449]/30"
        />
      </div>
    }
  `,
})
export class HomePage implements OnInit, AfterViewInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly heroGrid = viewChild<ElementRef<HTMLElement>>('heroGrid');
  readonly collectionTab = signal<'featured' | 'bestsellers'>('featured');
  readonly lightboxPhoto = signal<string | null>(null);

  readonly activeHeroTitle = computed(
    () => this.store.activeBanner()?.title || 'Timeless Elegance. Forever Yours.',
  );
  readonly activeHeroSubtitle = computed(
    () =>
      this.store.activeBanner()?.subtitle ||
      'Discover 916 BIS hallmarked gold, bridal necklace sets, antique & temple artistry, and contemporary rings at Uttambhagya Jewellers, Manchar.',
  );
  readonly activeHeroCta = computed(
    () => this.store.activeBanner()?.ctaLabel || 'Explore Collection',
  );
  readonly activeHeroLink = computed(
    () => this.store.activeBanner()?.ctaLink || '/collections',
  );
  readonly activeHeroImage = computed(
    () =>
      this.store.activeBanner()?.imageUrl ||
      '/assets/aistudio/WhatsApp_Image_2026-12-11_at_3.51.59_PM_a0cad076.jpeg',
  );

  readonly displayedShowcaseProducts = computed(() => {
    const items =
      this.collectionTab() === 'featured'
        ? this.store.featuredProducts()
        : this.store.bestSellerProducts();
    return items.slice(0, 6);
  });

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());
  readonly directionsUrl = computed(() => {
    const info = this.store.storeInfo();
    return `https://www.google.com/maps/dir/?api=1&destination=${info.mapLat},${info.mapLng}`;
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Timeless Elegance. Forever Yours.',
      'Every Occasion Deserves a Touch of Gold. Visit Uttambhagya Jewellers at Bazar Peth, Chawdi Chowk, Manchar, Pune.',
    );
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const grid = this.heroGrid()?.nativeElement;
    if (!grid) return;

    const easing = [0.22, 1, 0.36, 1] as const;

    const rule = grid.querySelector('.hero-rule');
    if (rule) {
      animate(rule, {scaleX: [0, 1], opacity: [0, 1]}, {duration: 0.7, ease: easing});
    }

    const targets = grid.querySelectorAll('.hero-stagger');
    if (targets.length > 0) {
      animate(
        targets,
        {opacity: [0, 1], x: [-16, 0]},
        {delay: stagger(0.075), duration: 0.75, ease: easing},
      );
    }

    const frame = grid.querySelector('.hero-frame');
    if (frame) {
      animate(
        frame,
        {opacity: [0.35, 1], scale: [1.05, 1]},
        {duration: 0.95, ease: easing},
      );
    }
  }

  categoryProductCount(slug: string): number {
    return this.store.getProductsByCategory(slug).length;
  }
}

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
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {animate, stagger} from 'motion';
import {LiveRates} from '../../components/live-rates/live-rates';
import {OfferSlideshow} from '../../components/offer-slideshow/offer-slideshow';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

interface HomeSectionCard {
  label: string;
  title: string;
  description: string;
  route: string;
  icon: string;
  cta: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatIconModule, ScrollReveal, LiveRates, OfferSlideshow],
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
                routerLink="/location"
                class="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#BA9449]/50 text-[#F4F6F3] hover:border-[#BA9449] hover:text-[#DBC187] transition-colors whitespace-nowrap shrink-0"
              >
                <mat-icon class="!text-[18px]">location_on</mat-icon>
                <span>View Showroom Map</span>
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
                  H. No. 331, Bazar Peth, Manchar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Live Indicative Gold & Silver Rates -->
    <app-live-rates />

    <!-- Current Showroom Offers Slideshow -->
    <app-offer-slideshow [showSectionHeading]="true" />

    <!-- Explore Every Section (Dedicated Pages Directory) -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div appScrollReveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F2420]/10 pb-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Explore Our Showroom
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
            Discover Every Experience
          </h2>
        </div>
        <a
          [href]="whatsappHref()"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 text-sm font-medium text-[#135347] hover:text-[#0F2420] transition-colors whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[18px]">chat</mat-icon>
          <span>WhatsApp Showroom Enquiry</span>
        </a>
      </div>

      <div appScrollReveal [revealDelay]="80" class="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
        @for (card of sectionCards(); track card.route) {
          <a
            [routerLink]="card.route"
            class="card-silk group flex flex-col justify-between bg-white border border-[#0F2420]/10 p-6"
          >
            <div>
              <div class="flex items-center justify-between gap-3">
                <div class="h-11 w-11 bg-[#135347]/8 text-[#135347] flex items-center justify-center transition-colors group-hover:bg-[#135347] group-hover:text-white">
                  <mat-icon class="!text-[22px]">{{ card.icon }}</mat-icon>
                </div>
                <span class="text-[11px] uppercase tracking-[0.18em] text-[#BA9449] font-medium">
                  {{ card.label }}
                </span>
              </div>
              <h3 class="mt-5 font-editorial text-2xl font-semibold text-[#0F2420] group-hover:text-[#135347] transition-colors">
                {{ card.title }}
              </h3>
              <p class="mt-2 text-xs sm:text-sm leading-relaxed text-[#0F2420]/70">
                {{ card.description }}
              </p>
            </div>
            <div class="mt-6 pt-4 border-t border-[#0F2420]/8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#135347]">
              <span>{{ card.cta }}</span>
              <mat-icon class="!text-[15px] transition-transform group-hover:translate-x-0.5">arrow_forward</mat-icon>
            </div>
          </a>
        }
      </div>
    </section>
  `,
})
export class HomePage implements OnInit, AfterViewInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly heroGrid = viewChild<ElementRef<HTMLElement>>('heroGrid');

  readonly activeHeroTitle = computed(
    () => this.store.activeBanner()?.title || 'Timeless Elegance. Forever Yours.',
  );
  readonly activeHeroSubtitle = computed(
    () =>
      this.store.activeBanner()?.subtitle ||
      'Discover 916 BIS hallmarked gold, bridal necklace sets, antique & temple artistry, and contemporary rings at Uttambhagya Jewellers LLP, Manchar.',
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

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  readonly sectionCards = computed<HomeSectionCard[]>(() => [
    {
      label: '12 Categories',
      title: 'Shop by Category',
      description: `Browse ${this.store.products().length} authentic showroom pieces across Gold, Diamond, Silver, Bridal, Mangalsutra, and more.`,
      route: '/collections',
      icon: 'grid_view',
      cta: 'Browse Collections',
    },
    {
      label: 'Showcase',
      title: 'Featured & Best Sellers',
      description: 'View our handpicked highlights and most-loved jewellery designs from the showroom.',
      route: '/featured',
      icon: 'star_outline',
      cta: 'View Showcase',
    },
    {
      label: 'Our Promise',
      title: 'Why Choose Us',
      description: '916 BIS Hallmarked purity, zero weight deduction on exchange, and Suvarna Vruddhi Yojana (12+1).',
      route: '/why-us',
      icon: 'verified',
      cta: 'Explore Trust',
    },
    {
      label: 'Visuals',
      title: 'Showroom Gallery',
      description: `Real showroom photographs, bridal necklace sets, and updates from ${this.store.storeInfo().instagramHandle}.`,
      route: '/gallery',
      icon: 'photo_library',
      cta: 'Open Gallery',
    },
    {
      label: 'Reviews',
      title: 'Google Maps Reviews',
      description: 'Read verified customer reviews directly from our Google Maps listing in Manchar, Pune.',
      route: '/testimonials',
      icon: 'format_quote',
      cta: 'Read Testimonials',
    },
    {
      label: 'Heritage',
      title: 'About Our Story',
      description: 'Meet Uttambhagya Jewellers LLP — our heritage, philosophy and craftsmanship.',
      route: '/about',
      icon: 'auto_stories',
      cta: 'Read Our Story',
    },
    {
      label: 'Map',
      title: 'Location & Directions',
      description: 'Find us at H. No. 331, Bazar Peth, Manchar, Ambegaon on the interactive Google Map.',
      route: '/location',
      icon: 'location_on',
      cta: 'Open Map',
    },
    {
      label: 'WhatsApp',
      title: 'Contact & Enquiry',
      description: 'Send your jewellery enquiry directly via WhatsApp or call our showroom numbers.',
      route: '/contact',
      icon: 'chat',
      cta: 'Send Enquiry',
    },
  ]);

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Timeless Elegance. Forever Yours.',
      'Every Occasion Deserves a Touch of Gold. Visit Uttambhagya Jewellers LLP at H. No. 331, Bazar Peth, Manchar, Ambegaon, Pune.',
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
}

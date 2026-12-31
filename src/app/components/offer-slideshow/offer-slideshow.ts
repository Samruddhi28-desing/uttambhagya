import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {StoreService} from '../../services/store';

export interface OfferSlide {
  id: string;
  imageUrl: string;
  alt: string;
  badge: string;
  title: string;
  marathiTitle: string;
  validity: string;
  summary: string;
  highlights: string[];
  whatsappMessage: string;
}

export const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'making-charges-50',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-31_at_4.36.33_PM_6b2f6107.jpeg',
    alt: 'Uttambhagya Jewellers LLP — Up to 50% off on making charges from 1 January to 15 January',
    badge: 'Limited Time Offer',
    title: 'Up to 50% Off on Making Charges',
    marathiTitle: 'मजुरीवरती ५०% पर्यंत सूट',
    validity: '1 January to 15 January',
    summary:
      'Celebrate the season at Uttambhagya Jewellers LLP, Manchar with up to 50% off on making charges across our gold, antique, temple, and diamond collections.',
    highlights: [
      '916 HUID BIS Hallmarked gold jewellery',
      'Latest designs in antique & temple jewellery',
      'IGI & GIA certified natural diamond collection',
      'Legacy of Manchar’s trusted Andusheth house',
    ],
    whatsappMessage:
      'Namaste Uttambhagya Jewellers LLP, I would like to know more about the Up to 50% Off on Making Charges offer (1 Jan to 15 Jan).',
  },
  {
    id: 'suvarna-vruddhi',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_9.49.00_PM_374832a6.jpeg',
    alt: 'Uttambhagya Jewellers LLP — Suvarna Vruddhi Yojana 12+1 monthly gold savings plan',
    badge: 'Gold Savings Plan',
    title: 'Suvarna Vruddhi Yojana (12 + 1)',
    marathiTitle: 'सुवर्णवृद्धी योजना · १२ हप्त्यांवर १ हप्ता मोफत',
    validity: 'Available All Year',
    summary:
      'Plan your favourite jewellery effortlessly with monthly savings—pay 12 installments and receive 1 bonus installment from Uttambhagya Jewellers LLP.',
    highlights: [
      '12 monthly installments + 1 bonus installment free',
      '916 BIS Hallmarked gold jewellery purity guarantee',
      'Zero gold weight deduction on exchange',
      'Wide range of bridal, antique & temple jewellery',
    ],
    whatsappMessage:
      'Namaste Uttambhagya Jewellers LLP, please share details about the Suvarna Vruddhi Yojana (12+1) monthly gold plan.',
  },
  {
    id: 'purity-promise',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-31_at_12.22.27_PM_0c971144.jpeg',
    alt: 'Uttambhagya Jewellers LLP — Purity guarantee, zero deduction exchange, and certified diamonds',
    badge: 'Showroom Guarantee',
    title: 'Purity, Exchange & Diamond Promise',
    marathiTitle: 'शुद्धतेची हमी व हिऱ्यांचे दागिने',
    validity: 'Everyday Assurance',
    summary:
      'Every ornament at our Manchar showroom is backed by 916 HUID hallmark certification, transparent zero-deduction exchange, and certified real diamonds.',
    highlights: [
      '916 HUID BIS Hallmarked jewellery only',
      'No gold weight deduction on exchange of our 916 pieces',
      'IGI & GIA certified authentic diamond jewellery',
      'Fresh modern, antique & designer collections',
    ],
    whatsappMessage:
      'Namaste Uttambhagya Jewellers LLP, I would like to visit the Manchar showroom to view your hallmarked gold and diamond collection.',
  },
];

@Component({
  selector: 'app-offer-slideshow',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      [class.py-12]="!showSectionHeading()"
      [class.lg:py-16]="!showSectionHeading()"
      [class.pt-14]="showSectionHeading()"
      [class.pb-4]="showSectionHeading()"
      aria-label="Showroom offers slideshow"
      tabindex="0"
      (keydown.arrowLeft)="prev()"
      (keydown.arrowRight)="next()"
      (mouseenter)="isPaused.set(true)"
      (mouseleave)="isPaused.set(false)"
    >
      @if (showSectionHeading()) {
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F2420]/10 pb-5 mb-8">
          <div>
            <p class="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none text-[#BA9449]">local_offer</mat-icon>
              <span>Special Offers & Schemes</span>
            </p>
            <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
              Current Showroom Offers
            </h2>
          </div>
          <a
            routerLink="/offers"
            class="inline-flex items-center gap-1.5 text-sm font-medium text-[#135347] hover:text-[#0F2420] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Offers Page</span>
            <mat-icon class="!text-[18px]">arrow_forward</mat-icon>
          </a>
        </div>
      }

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch bg-white border border-[#0F2420]/10 p-4 sm:p-6 lg:p-8 shadow-sm">
        <!-- Left: Portrait Poster Slideshow Stage -->
        <div class="lg:col-span-6 relative">
          <div class="protected-media relative w-full aspect-[3/4] sm:aspect-[4/5] bg-[#0F2420] border border-[#BA9449]/35 overflow-hidden select-none">
            @for (slide of slides; track slide.id; let idx = $index) {
              <img
                [src]="slide.imageUrl"
                [alt]="slide.alt"
                referrerpolicy="no-referrer"
                class="absolute inset-0 h-full w-full object-contain transition-opacity duration-700"
                [class.opacity-100]="activeIndex() === idx"
                [class.opacity-0]="activeIndex() !== idx"
                [class.pointer-events-none]="true"
              />
            }

            <!-- Prev / Next controls -->
            <button
              type="button"
              (click)="prev()"
              aria-label="Previous offer slide"
              class="absolute left-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-[#0F2420]/75 text-white border border-[#BA9449]/50 hover:bg-[#135347] transition-colors flex items-center justify-center cursor-pointer"
            >
              <mat-icon class="!text-[22px] !w-[22px] !h-[22px] leading-none">chevron_left</mat-icon>
            </button>

            <button
              type="button"
              (click)="next()"
              aria-label="Next offer slide"
              class="absolute right-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-[#0F2420]/75 text-white border border-[#BA9449]/50 hover:bg-[#135347] transition-colors flex items-center justify-center cursor-pointer"
            >
              <mat-icon class="!text-[22px] !w-[22px] !h-[22px] leading-none">chevron_right</mat-icon>
            </button>

            <!-- Slide Counter & Play/Pause -->
            <div class="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
              <span class="bg-[#0F2420]/80 text-[#DBC187] px-2.5 py-1 text-[11px] font-semibold tracking-wider tabular-nums border border-[#BA9449]/35">
                {{ activeIndex() + 1 }} / {{ slides.length }}
              </span>
              <button
                type="button"
                (click)="toggleAutoPlay()"
                [attr.aria-label]="autoPlayEnabled() ? 'Pause slideshow' : 'Play slideshow'"
                class="inline-flex items-center gap-1 bg-[#0F2420]/80 text-white px-2.5 py-1 text-[11px] font-medium border border-[#BA9449]/35 hover:bg-[#135347] transition-colors cursor-pointer"
              >
                <mat-icon class="!text-[14px] !w-[14px] !h-[14px] leading-none">
                  {{ autoPlayEnabled() ? 'pause' : 'play_arrow' }}
                </mat-icon>
                <span>{{ autoPlayEnabled() ? 'Pause' : 'Play' }}</span>
              </button>
            </div>
          </div>

          <!-- Slide Dots -->
          <div class="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Select offer slide">
            @for (slide of slides; track slide.id; let idx = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeIndex() === idx"
                [attr.aria-label]="'Show slide ' + (idx + 1) + ': ' + slide.title"
                (click)="goTo(idx)"
                class="h-2.5 transition-all cursor-pointer rounded-full"
                [class.w-8]="activeIndex() === idx"
                [class.bg-[#135347]]="activeIndex() === idx"
                [class.w-2.5]="activeIndex() !== idx"
                [class.bg-[#0F2420]/20]="activeIndex() !== idx"
              ></button>
            }
          </div>
        </div>

        <!-- Right: Active Offer Details -->
        <div class="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-3">
              <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#135347]">
                <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none text-[#BA9449]">local_offer</mat-icon>
                {{ activeSlide().badge }}
              </span>
              <span class="text-xs text-[#0F2420]/55 tabular-nums">
                {{ activeSlide().validity }}
              </span>
            </div>

            <div>
              <h3 class="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420] leading-tight">
                {{ activeSlide().title }}
              </h3>
              <p class="mt-1.5 text-base font-medium text-[#BA9449]">
                {{ activeSlide().marathiTitle }}
              </p>
            </div>

            <p class="text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
              {{ activeSlide().summary }}
            </p>

            <ul class="space-y-2.5 pt-2 border-t border-[#0F2420]/10">
              @for (item of activeSlide().highlights; track item) {
                <li class="flex items-start gap-2.5 text-sm text-[#0F2420]/85">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] leading-none text-[#135347] shrink-0 mt-0.5">
                    verified
                  </mat-icon>
                  <span>{{ item }}</span>
                </li>
              }
            </ul>
          </div>

          <!-- Actions & Thumbnails -->
          <div class="space-y-5 pt-4 border-t border-[#0F2420]/10">
            <div class="flex flex-wrap items-center gap-3">
              <a
                [href]="whatsappHref()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors whitespace-nowrap"
              >
                <mat-icon class="!text-[16px]">chat</mat-icon>
                <span>Enquire on WhatsApp</span>
              </a>
              <a
                routerLink="/location"
                class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] hover:text-[#135347] transition-colors whitespace-nowrap"
              >
                <mat-icon class="!text-[16px]">location_on</mat-icon>
                <span>Visit Showroom</span>
              </a>
            </div>

            <!-- Thumbnail switcher -->
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F2420]/50 mb-2">
                All Current Offers
              </p>
              <div class="grid grid-cols-3 gap-3">
                @for (slide of slides; track slide.id; let idx = $index) {
                  <button
                    type="button"
                    (click)="goTo(idx)"
                    class="group relative overflow-hidden border transition-colors text-left cursor-pointer"
                    [class.border-[#135347]]="activeIndex() === idx"
                    [class.ring-2]="activeIndex() === idx"
                    [class.ring-[#BA9449]/60]="activeIndex() === idx"
                    [class.border-[#0F2420]/15]="activeIndex() !== idx"
                  >
                    <div class="aspect-[4/3] bg-[#0F2420]/5 overflow-hidden">
                      <img
                        [src]="slide.imageUrl"
                        [alt]="slide.title"
                        referrerpolicy="no-referrer"
                        class="h-full w-full object-cover object-top pointer-events-none transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p class="px-2 py-1.5 text-[10px] font-semibold text-[#0F2420] truncate bg-[#F4F6F3]">
                      {{ slide.title }}
                    </p>
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class OfferSlideshow implements OnInit {
  private readonly store = inject(StoreService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly showSectionHeading = input<boolean>(false);

  readonly slides = OFFER_SLIDES;
  readonly activeIndex = signal(0);
  readonly isPaused = signal(false);
  readonly autoPlayEnabled = signal(true);

  readonly activeSlide = computed(() => this.slides[this.activeIndex()] ?? this.slides[0]);
  readonly whatsappHref = computed(() =>
    this.store.buildWhatsAppUrl(this.activeSlide().whatsappMessage),
  );

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const timer = setInterval(() => {
        if (this.autoPlayEnabled() && !this.isPaused()) {
          this.next();
        }
      }, 5000);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    }
  }

  next(): void {
    this.activeIndex.update((i) => (i + 1) % this.slides.length);
  }

  prev(): void {
    this.activeIndex.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  goTo(index: number): void {
    if (index >= 0 && index < this.slides.length) {
      this.activeIndex.set(index);
    }
  }

  toggleAutoPlay(): void {
    this.autoPlayEnabled.update((v) => !v);
  }
}

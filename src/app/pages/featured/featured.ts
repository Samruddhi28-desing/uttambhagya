import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ProductCard} from '../../components/product-card/product-card';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-featured',
  imports: [RouterLink, MatIconModule, ProductCard, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Featured & Best Sellers</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Showroom Showcase
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
          Handpicked highlights and customer favourites from Uttambhagya Jewellers LLP, Manchar — crafted across bridal sets, traditional gold, and everyday elegance.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div appScrollReveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#0F2420]/10 pb-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Curated Selection
          </p>
          <h2 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
            {{ activeTab() === 'featured' ? 'Featured Jewellery Collection' : 'Best-Selling Designs' }}
          </h2>
        </div>

        <div class="inline-flex items-center gap-1 p-1 bg-white border border-[#0F2420]/10 self-start">
          <button
            type="button"
            (click)="activeTab.set('featured')"
            [class]="
              activeTab() === 'featured'
                ? 'px-4 py-2 text-xs font-semibold bg-[#0F2420] text-white transition-colors cursor-pointer whitespace-nowrap'
                : 'px-4 py-2 text-xs font-medium text-[#0F2420]/70 hover:text-[#0F2420] transition-colors cursor-pointer whitespace-nowrap'
            "
          >
            Featured ({{ store.featuredProducts().length }})
          </button>
          <button
            type="button"
            (click)="activeTab.set('bestsellers')"
            [class]="
              activeTab() === 'bestsellers'
                ? 'px-4 py-2 text-xs font-semibold bg-[#0F2420] text-white transition-colors cursor-pointer whitespace-nowrap'
                : 'px-4 py-2 text-xs font-medium text-[#0F2420]/70 hover:text-[#0F2420] transition-colors cursor-pointer whitespace-nowrap'
            "
          >
            Best Sellers ({{ store.bestSellerProducts().length }})
          </button>
        </div>
      </div>

      @if (displayedProducts().length > 0) {
        <div appScrollReveal [revealDelay]="80" class="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          @for (item of displayedProducts(); track item.id) {
            <app-product-card [product]="item" />
          }
        </div>
      } @else {
        <div class="mt-10 border border-[#0F2420]/10 bg-white p-10 text-center">
          <p class="font-editorial text-2xl text-[#0F2420]">
            New showroom highlights are being curated.
          </p>
          <a
            routerLink="/collections"
            class="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#135347] hover:underline"
          >
            <span>Browse All Collections</span>
            <mat-icon class="!text-[16px]">arrow_forward</mat-icon>
          </a>
        </div>
      }

      <div class="mt-12 flex flex-wrap items-center justify-center gap-4">
        <a
          routerLink="/collections"
          class="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white hover:bg-[#135347] transition-colors"
        >
          <span>View All {{ store.products().length }} Showroom Designs</span>
          <mat-icon class="!text-[16px]">arrow_forward</mat-icon>
        </a>
        <a
          [href]="whatsappHref()"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
        >
          <mat-icon class="!text-[16px]">chat</mat-icon>
          <span>Enquire on WhatsApp</span>
        </a>
      </div>
    </section>
  `,
})
export class FeaturedPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);

  readonly activeTab = signal<'featured' | 'bestsellers'>('featured');

  readonly displayedProducts = computed(() =>
    this.activeTab() === 'featured'
      ? this.store.featuredProducts()
      : this.store.bestSellerProducts(),
  );

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Featured & Best-Selling Jewellery',
      'Explore featured collections and best-selling jewellery designs at Uttambhagya Jewellers LLP, Manchar, Pune.',
    );
  }
}

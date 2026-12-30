import {ChangeDetectionStrategy, Component, computed, inject, OnInit} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-why-us',
  imports: [RouterLink, MatIconModule, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Why Choose Us</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Why Choose Uttambhagya Jewellers LLP
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
          Every promise at our Bazar Peth, Manchar showroom rests on certified purity, honest exchange practices, and warm personal care.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <div appScrollReveal class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <article class="card-silk bg-white border border-[#0F2420]/10 p-8">
          <div class="h-12 w-12 bg-[#135347]/10 text-[#135347] flex items-center justify-center">
            <mat-icon class="!text-[26px]">verified</mat-icon>
          </div>
          <h2 class="mt-5 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
            916 BIS Hallmarked Purity
          </h2>
          <p class="mt-3 text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
            Every gold ornament is hallmarked for assured purity, backed by transparent weight checking and clear billing so you buy with complete confidence.
          </p>
        </article>

        <article class="card-silk bg-white border border-[#0F2420]/10 p-8">
          <div class="h-12 w-12 bg-[#135347]/10 text-[#135347] flex items-center justify-center">
            <mat-icon class="!text-[26px]">swap_horiz</mat-icon>
          </div>
          <h2 class="mt-5 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
            Zero Weight Deduction
          </h2>
          <p class="mt-3 text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
            Enjoy honest value on gold exchange or remaking with no hidden weight cuts — fair, straightforward valuation for every family across generations.
          </p>
        </article>

        <article class="card-silk bg-white border border-[#0F2420]/10 p-8">
          <div class="h-12 w-12 bg-[#135347]/10 text-[#135347] flex items-center justify-center">
            <mat-icon class="!text-[26px]">savings</mat-icon>
          </div>
          <h2 class="mt-5 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
            Suvarna Vruddhi Yojana (12+1)
          </h2>
          <p class="mt-3 text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
            Plan weddings and festive jewellery effortlessly through our monthly gold savings scheme: pay 12 monthly installments and receive 1 bonus installment from our showroom.
          </p>
        </article>

        <article class="card-silk bg-white border border-[#0F2420]/10 p-8">
          <div class="h-12 w-12 bg-[#135347]/10 text-[#135347] flex items-center justify-center">
            <mat-icon class="!text-[26px]">auto_awesome</mat-icon>
          </div>
          <h2 class="mt-5 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
            Antique, Temple & Modern Craft
          </h2>
          <p class="mt-3 text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
            Discover traditional Maharashtrian bridal ensembles alongside refined antique, temple, and contemporary rings and daily-wear designs.
          </p>
        </article>
      </div>

      <div appScrollReveal class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-[#0F2420]/10 p-6 sm:p-10">
        <div class="lg:col-span-6">
          <img
            [src]="store.storeInfo().flyerImage"
            alt="Uttambhagya Jewellers LLP official Suvarna Vruddhi Yojana and purity guarantee brochure"
            referrerpolicy="no-referrer"
            class="w-full max-h-[520px] object-contain bg-[#F4F6F3] border border-[#0F2420]/10"
          />
        </div>
        <div class="lg:col-span-6 space-y-5">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Official Showroom Promise
          </p>
          <h2 class="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420] text-balance">
            Transparent Purity & Monthly Gold Savings in Manchar
          </h2>
          <p class="text-sm sm:text-base leading-relaxed text-[#0F2420]/75">
            Whether you are shopping for a wedding trousseau, exchanging heirloom gold, or starting your monthly Suvarna Vruddhi plan, our showroom team at H. No. 331, Bazar Peth, Manchar is here to guide you personally.
          </p>
          <div class="pt-2 flex flex-wrap gap-3">
            <a
              [href]="whatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
            >
              <mat-icon class="!text-[16px]">chat</mat-icon>
              <span>Ask About Suvarna Vruddhi</span>
            </a>
            <a
              routerLink="/location"
              class="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/25 text-[#0F2420] hover:border-[#BA9449] transition-colors"
            >
              <mat-icon class="!text-[16px]">location_on</mat-icon>
              <span>View Showroom Map</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class WhyUsPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);

  readonly whatsappHref = computed(() =>
    this.store.buildWhatsAppUrl(
      'Namaste Uttambhagya Jewellers LLP, I would like to know more about the Suvarna Vruddhi Yojana (12+1 plan) and your exchange policy.',
    ),
  );

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Why Choose Us — Purity & Suvarna Vruddhi',
      '916 BIS Hallmarked purity, zero weight deduction exchange, and Suvarna Vruddhi Yojana (12+1) at Uttambhagya Jewellers LLP, Manchar.',
    );
  }
}

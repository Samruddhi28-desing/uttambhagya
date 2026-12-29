import {ChangeDetectionStrategy, Component, computed, inject, OnInit} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {BrandLotus} from '../../components/brand-lotus/brand-lotus';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-about',
  imports: [RouterLink, MatIconModule, BrandLotus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div class="flex items-center gap-4">
          <app-brand-lotus [size]="56" />
          <p class="text-xs uppercase tracking-[0.22em] text-[#BA9449] font-medium">
            Our Story · Manchar, Pune
          </p>
        </div>
        <h1 class="mt-4 font-editorial text-4xl sm:text-5xl font-semibold text-white text-balance max-w-3xl">
          {{ store.storeInfo().brandName }} — {{ store.storeInfo().marathiName }}
        </h1>
        <p class="mt-4 font-editorial italic text-2xl text-[#DBC187]">
          "{{ store.storeInfo().tagline }}"
        </p>
        <p class="mt-3 text-sm text-[#F4F6F3]/75">
          {{ store.storeInfo().proprietorLine }} · {{ store.storeInfo().addressLine1 }}
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <!-- Shop History & Storefront -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        <div class="lg:col-span-6 space-y-8">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              01. Shop History
            </p>
            <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
              Serving Manchar & Ambegaon
            </h2>
            <p class="mt-3 text-base leading-relaxed text-[#0F2420]/80">
              {{ store.storeInfo().about.shopHistory }}
            </p>
          </div>

          <div class="border-t border-[#0F2420]/10 pt-8">
            <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              02. Leadership & Guidance
            </p>
            <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
              Founder Introduction
            </h2>
            <p class="mt-3 text-base leading-relaxed text-[#0F2420]/80">
              {{ store.storeInfo().about.founderIntro }}
            </p>
          </div>
        </div>

        <div class="lg:col-span-6 min-h-[360px]">
          <div class="h-full overflow-hidden border border-[#0F2420]/12 bg-[#0F2420]">
            <img
              [src]="store.storeInfo().storefrontImage"
              alt="Uttambhagya Jewellers showroom exterior in Manchar"
              referrerpolicy="no-referrer"
              class="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <!-- Philosophy, Craftsmanship, Relationships -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 border-t border-[#0F2420]/10 pt-14">
        <article class="bg-white border border-[#0F2420]/10 p-7">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            03. Philosophy
          </p>
          <h3 class="mt-2 font-editorial text-2xl font-semibold text-[#0F2420]">
            Brand Philosophy
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-[#0F2420]/75">
            {{ store.storeInfo().about.brandPhilosophy }}
          </p>
        </article>

        <article class="bg-white border border-[#0F2420]/10 p-7">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            04. Artistry
          </p>
          <h3 class="mt-2 font-editorial text-2xl font-semibold text-[#0F2420]">
            Jewellery Craftsmanship
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-[#0F2420]/75">
            {{ store.storeInfo().about.craftsmanship }}
          </p>
        </article>

        <article class="bg-white border border-[#0F2420]/10 p-7">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            05. Community
          </p>
          <h3 class="mt-2 font-editorial text-2xl font-semibold text-[#0F2420]">
            Customer Relationships
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-[#0F2420]/75">
            {{ store.storeInfo().about.customerRelationships }}
          </p>
        </article>
      </div>

      <!-- Store Photographs & Official Identity -->
      <div class="border-t border-[#0F2420]/10 pt-14">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              06. Showroom Photographs
            </p>
            <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
              Inside & Outside Our Manchar Showroom
            </h2>
          </div>
        </div>

        <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white border border-[#0F2420]/10 overflow-hidden">
            <img
              [src]="store.storeInfo().flyerImage"
              alt="Uttambhagya Jewellers Suvarna Vruddhi and 916 Hallmark Guarantee"
              referrerpolicy="no-referrer"
              class="w-full h-[420px] object-contain bg-[#F4F6F3]"
            />
            <div class="p-4 border-t border-[#0F2420]/10 text-xs text-[#0F2420]/75">
              Official Showroom Guarantee — 916 Hallmarked Gold, Zero Deduction Exchange & Suvarna Vruddhi Yojana
            </div>
          </div>

          <div class="flex flex-col gap-6">
            <div class="bg-white border border-[#0F2420]/10 overflow-hidden">
              <img
                [src]="store.storeInfo().bannerImage"
                alt="Uttambhagya Jewellers official banner"
                referrerpolicy="no-referrer"
                class="w-full h-44 object-contain bg-[#0F2420]"
              />
              <div class="p-4 border-t border-[#0F2420]/10 text-xs text-[#0F2420]/75">
                Official Signage — Bazar Peth, Chawdi Chowk, Manchar
              </div>
            </div>

            <div class="flex-1 bg-[#135347] text-[#F4F6F3] p-7 flex flex-col justify-between">
              <div>
                <h3 class="font-editorial text-2xl font-semibold text-white">
                  Visit Us in Person
                </h3>
                <p class="mt-2 text-sm text-[#F4F6F3]/80 leading-relaxed">
                  Experience our jewellery collections in person at {{ store.storeInfo().addressLine1 }}, {{ store.storeInfo().addressLine2 }}.
                </p>
              </div>
              <div class="mt-6 flex flex-wrap gap-3">
                <a
                  routerLink="/collections"
                  class="px-5 py-2.5 text-xs font-semibold bg-[#BA9449] text-[#0F2420] hover:bg-[#DBC187] transition-colors"
                >
                  Explore Collections
                </a>
                <a
                  routerLink="/location"
                  class="px-5 py-2.5 text-xs font-semibold border border-white/30 text-white hover:border-[#BA9449] transition-colors"
                >
                  View Map
                </a>
                <a
                  [href]="whatsappHref()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="px-5 py-2.5 text-xs font-semibold border border-white/30 text-white hover:border-[#BA9449] transition-colors"
                >
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AboutPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'About Us',
      'Learn about Uttambhagya Jewellers (M/s. Dineshkumar Uttamchand Samdadiya) in Bazar Peth, Chawdi Chowk, Manchar, Pune.',
    );
  }
}

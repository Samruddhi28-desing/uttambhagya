import {isPlatformBrowser} from '@angular/common';
import {ChangeDetectionStrategy, Component, computed, inject, OnInit, PLATFORM_ID} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ShowroomMap} from '../../components/showroom-map/showroom-map';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-location',
  imports: [RouterLink, MatIconModule, ShowroomMap, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Location</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Showroom Location & Map
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
          Find Uttambhagya Jewellers LLP at H. No. 331, Uttambhagya Jewellers, Bazar Peth, Manchar, Ambegaon, Dist. Pune 410503.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div appScrollReveal class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div class="lg:col-span-4 flex flex-col justify-between bg-white border border-[#0F2420]/10 p-7 sm:p-8">
          <div class="space-y-6">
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
            </div>

            <div class="space-y-4 border-t border-[#0F2420]/10 pt-5 text-sm">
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
              <div class="flex items-start gap-3">
                <mat-icon class="text-[#BA9449] !text-[20px]">pin_drop</mat-icon>
                <p class="text-[#0F2420]/75 text-xs tabular-nums">
                  {{ store.storeInfo().mapLat }}, {{ store.storeInfo().mapLng }}
                </p>
              </div>
            </div>
          </div>

          <div class="mt-8 flex flex-col gap-3">
            <a
              [href]="directionsUrl()"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white hover:bg-[#135347] transition-colors"
            >
              <mat-icon class="!text-[16px]">directions</mat-icon>
              <span>Open Directions in Google Maps</span>
            </a>
            <a
              [href]="whatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
            >
              <mat-icon class="!text-[16px]">chat</mat-icon>
              <span>Ask Directions on WhatsApp</span>
            </a>
            <a
              routerLink="/contact"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors"
            >
              <mat-icon class="!text-[16px]">mail</mat-icon>
              <span>Go to Enquiry Form</span>
            </a>
          </div>
        </div>

        <div class="lg:col-span-8 min-h-[420px] lg:min-h-[540px] flex flex-col">
          <div class="flex-1">
            <app-showroom-map
              [lat]="store.storeInfo().mapLat"
              [lng]="store.storeInfo().mapLng"
              [label]="store.storeInfo().brandName"
              [address]="store.storeInfo().addressLine1 + ', ' + store.storeInfo().addressLine2"
              [mapUrl]="store.storeInfo().mapUrl || 'https://share.google/JYOWfkQmNNIbPhpCI'"
            />
          </div>
        </div>
      </div>

      <div appScrollReveal class="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white border border-[#0F2420]/10 p-6 sm:p-8">
        <div class="overflow-hidden border border-[#0F2420]/10 bg-[#0F2420] h-64 sm:h-72">
          <img
            [src]="store.storeInfo().storefrontImage"
            alt="Uttambhagya Jewellers LLP showroom exterior at H. No. 331, Bazar Peth, Manchar"
            referrerpolicy="no-referrer"
            class="h-full w-full object-cover"
          />
        </div>
        <div class="space-y-3">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Registered Place of Business
          </p>
          <h2 class="font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
            H. No. 331, Bazar Peth, Manchar
          </h2>
          <p class="text-sm leading-relaxed text-[#0F2420]/75">
            Visit <strong>Uttambhagya Jewellers LLP</strong> (उत्तमभाग्य ज्वेलर्स) at H. No. 331, Uttambhagya Jewellers, Bazar Peth, Manchar, Ambegaon, Dist. Pune, Maharashtra 410503. Walk in anytime during business hours for bridal consultations, gold purity checks, and Suvarna Vruddhi plans.
          </p>
        </div>
      </div>
    </section>
  `,
})
export class LocationPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly whatsappHref = computed(() =>
    this.store.buildWhatsAppUrl(
      'Namaste Uttambhagya Jewellers LLP, please share landmark details to reach your Manchar showroom.',
    ),
  );

  readonly directionsUrl = computed(() => {
    const info = this.store.storeInfo();
    return (
      info.mapUrl ||
      `https://www.google.com/maps/dir/?api=1&destination=${info.mapLat},${info.mapLng}`
    );
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Showroom Location & Map',
      'Locate Uttambhagya Jewellers LLP at H. No. 331, Bazar Peth, Manchar, Ambegaon, Pune with interactive Google Maps and directions.',
    );
    if (isPlatformBrowser(this.platformId) && !this.store.googleReviewsState()?.location) {
      void this.store.fetchGoogleReviews().catch(() => undefined);
    }
  }
}

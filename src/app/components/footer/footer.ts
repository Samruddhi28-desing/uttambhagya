import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {StoreService} from '../../services/store';
import {BrandLotus} from '../brand-lotus/brand-lotus';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, MatIconModule, BrandLotus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="bg-[#0F2420] text-[#F4F6F3] border-t border-[#BA9449]/25">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <!-- Brand Column -->
          <div>
            <div class="flex items-center gap-3">
              <app-brand-lotus [size]="48" />
              <div>
                <h2 class="font-editorial text-2xl font-semibold text-white">
                  {{ store.storeInfo().brandName }}
                </h2>
                <p class="text-xs text-[#BA9449]">{{ store.storeInfo().marathiName }}</p>
              </div>
            </div>
            <p class="mt-4 font-editorial italic text-lg text-[#DBC187]">
              "{{ store.storeInfo().tagline }}"
            </p>
            <p class="mt-3 text-xs leading-relaxed text-[#F4F6F3]/70">
              {{ store.storeInfo().proprietorLine }}
            </p>
          </div>

          <!-- Collections -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-widest text-[#BA9449]">
              Collections
            </h3>
            <ul class="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#F4F6F3]/80">
              @for (cat of store.categories(); track cat.slug) {
                <li>
                  <a
                    [routerLink]="['/collections', cat.slug]"
                    class="hover:text-[#BA9449] transition-colors"
                  >
                    {{ cat.name }}
                  </a>
                </li>
              }
            </ul>
          </div>

          <!-- Showroom & Contact -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-widest text-[#BA9449]">
              Manchar Showroom
            </h3>
            <div class="mt-4 space-y-2.5 text-sm text-[#F4F6F3]/80">
              <p class="leading-relaxed">
                {{ store.storeInfo().addressLine1 }}<br />
                {{ store.storeInfo().addressLine2 }}
              </p>
              <p class="text-xs text-[#BA9449]/90">
                {{ store.storeInfo().marathiAddress }}
              </p>
              <div class="pt-1 flex flex-col gap-1 tabular-nums">
                @for (phone of store.storeInfo().phones; track phone) {
                  <a [href]="'tel:+91' + phone" class="hover:text-[#BA9449] transition-colors">
                    +91 {{ phone }}
                  </a>
                }
              </div>
              <p class="text-xs text-[#F4F6F3]/65 pt-1">
                {{ store.storeInfo().businessHours }}
              </p>
            </div>
          </div>

          <!-- Connect & Portal -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-widest text-[#BA9449]">
              Customer Care
            </h3>
            <ul class="mt-4 space-y-2.5 text-sm text-[#F4F6F3]/80">
              <li>
                <a
                  [href]="whatsappHref()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 hover:text-[#BA9449] transition-colors"
                >
                  <mat-icon class="!text-[16px]">chat</mat-icon>
                  <span>WhatsApp Enquiry</span>
                </a>
              </li>
              <li>
                <a
                  [href]="store.storeInfo().instagramUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 hover:text-[#BA9449] transition-colors"
                >
                  <mat-icon class="!text-[16px]">photo_camera</mat-icon>
                  <span>{{ store.storeInfo().instagramHandle }}</span>
                </a>
              </li>
              <li>
                <a routerLink="/featured" class="hover:text-[#BA9449] transition-colors">
                  Featured & Best Sellers
                </a>
              </li>
              <li>
                <a routerLink="/offers" class="hover:text-[#BA9449] transition-colors">
                  Offers & Schemes
                </a>
              </li>
              <li>
                <a routerLink="/why-us" class="hover:text-[#BA9449] transition-colors">
                  Why Choose Us
                </a>
              </li>
              <li>
                <a routerLink="/gallery" class="hover:text-[#BA9449] transition-colors">
                  Showroom Gallery
                </a>
              </li>
              <li>
                <a routerLink="/testimonials" class="hover:text-[#BA9449] transition-colors">
                  Customer Testimonials
                </a>
              </li>
              <li>
                <a routerLink="/about" class="hover:text-[#BA9449] transition-colors">
                  About Our Story
                </a>
              </li>
              <li>
                <a routerLink="/location" class="hover:text-[#BA9449] transition-colors">
                  Location & Map
                </a>
              </li>
              <li>
                <a routerLink="/contact" class="hover:text-[#BA9449] transition-colors">
                  Contact & Enquiry Form
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F4F6F3]/60">
          <p>
            © 2026 {{ store.storeInfo().brandName }} · {{ store.storeInfo().addressLine1 }}.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <p>916 BIS Hallmarked Jewellery · Suvarna Vruddhi Yojana</p>
            <a
              routerLink="/owner-rates"
              class="text-[#F4F6F3]/40 hover:text-[#DBC187] transition-colors inline-flex items-center gap-1"
            >
              <mat-icon class="!text-[12px] !w-[12px] !h-[12px] leading-none">tune</mat-icon>
              <span>Owner</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly store = inject(StoreService);
  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());
}

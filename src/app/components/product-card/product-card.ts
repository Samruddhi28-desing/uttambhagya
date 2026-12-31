import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {JewelleryProduct} from '../../models/store.models';
import {StoreService} from '../../services/store';
import {CategoryMotif} from '../category-motif/category-motif';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, MatIconModule, CategoryMotif],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="card-silk group flex flex-col bg-white border border-[#0F2420]/10"
    >
      <a
        [routerLink]="['/product', product().id]"
        class="protected-media relative block aspect-[4/3] w-full overflow-hidden bg-[#0A1916]"
      >
        @if (primaryImage() && !imgError()) {
          <img
            [src]="primaryImage()"
            [alt]="product().name"
            referrerpolicy="no-referrer"
            loading="lazy"
            (error)="imgError.set(true)"
            class="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        } @else {
          <div class="flex h-full w-full flex-col items-center justify-center bg-[#F4F6F3] p-6 text-center">
            <div class="h-24 w-24">
              <app-category-motif [motif]="categoryMotif()" />
            </div>
            <p class="mt-2 text-xs tracking-wide text-[#0F2420]/60">
              Showroom Photograph Pending
            </p>
          </div>
        }
        @if (product().images.length > 1) {
          <span class="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            <mat-icon class="!text-[13px] !w-[13px] !h-[13px] leading-none">photo_library</mat-icon>
            <span>{{ product().images.length }}</span>
          </span>
        }
        @if (!product().available) {
          <div class="absolute inset-x-0 bottom-0 bg-[#0F2420]/85 px-3 py-1.5 text-center text-[11px] tracking-wider text-[#F4F6F3] uppercase">
            Currently Unavailable · Custom Order Possible
          </div>
        }
      </a>

      <div class="flex flex-1 flex-col justify-between p-5">
        <div>
          <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#0F2420]/60">
            <span class="uppercase tracking-wider">{{ categoryName() }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ product().metalType }}</span>
            @if (product().purity) {
              <span aria-hidden="true">·</span>
              <span>{{ product().purity }}</span>
            }
            @if (product().weight) {
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">{{ product().weight }}</span>
            }
          </div>

          <h3 class="mt-2 font-editorial text-xl font-semibold leading-snug text-[#0F2420] group-hover:text-[#135347] transition-colors">
            <a [routerLink]="['/product', product().id]" class="focus-visible:outline-none focus-visible:underline">
              {{ product().name }}
            </a>
          </h3>

          <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-[#0F2420]/70">
            {{ product().description }}
          </p>
        </div>

        <div class="mt-5 flex items-center justify-between border-t border-[#0F2420]/8 pt-4 gap-3">
          <div class="text-sm font-medium text-[#0F2420] tabular-nums">
            @if (product().price) {
              <span>{{ product().price }}</span>
            } @else {
              <span class="text-[#135347]">Price on Request</span>
            }
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <a
              [href]="whatsappUrl()"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enquire on WhatsApp"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#135347] border border-[#135347]/25 hover:bg-[#135347] hover:text-white transition-colors whitespace-nowrap"
            >
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none">chat</mat-icon>
              <span>Enquire</span>
            </a>
            <a
              [routerLink]="['/product', product().id]"
              class="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#0F2420] text-white hover:bg-[#135347] transition-colors whitespace-nowrap"
            >
              <span>Details</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  `,
})
export class ProductCard {
  private readonly store = inject(StoreService);
  readonly product = input.required<JewelleryProduct>();
  readonly imgError = signal(false);

  readonly primaryImage = computed(() => this.product().images?.[0] || '');
  readonly categoryName = computed(() =>
    this.store.getCategoryName(this.product().categorySlug),
  );
  readonly categoryMotif = computed(
    () => this.store.getCategoryBySlug(this.product().categorySlug)?.motif || 'gold',
  );
  readonly whatsappUrl = computed(() =>
    this.store.buildWhatsAppUrl(
      `Namaste Uttambhagya Jewellers LLP, I would like to enquire about "${this.product().name}" (${this.categoryName()}).`,
    ),
  );
}

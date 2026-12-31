import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {CategoryMotif} from '../../components/category-motif/category-motif';
import {ProductCard} from '../../components/product-card/product-card';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, MatIconModule, ReactiveFormsModule, ProductCard, CategoryMotif],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as item) {
      <section class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <!-- Breadcrumb -->
        <nav class="flex items-center gap-2 text-xs text-[#0F2420]/65 mb-8" aria-label="Breadcrumb">
          <a routerLink="/" class="hover:text-[#135347]">Home</a>
          <span aria-hidden="true">/</span>
          <a [routerLink]="['/collections', item.categorySlug]" class="hover:text-[#135347]">
            {{ categoryName() }}
          </a>
          <span aria-hidden="true">/</span>
          <span class="text-[#0F2420] font-medium truncate">{{ item.name }}</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <!-- Left: Multi-Image Gallery -->
          <div class="lg:col-span-7 space-y-4">
            <div class="protected-media relative aspect-[4/3] w-full overflow-hidden bg-[#0A1916] border border-[#0F2420]/10">
              @if (activeImage() && !mainImgError()) {
                <button
                  type="button"
                  (click)="zoomOpen.set(true)"
                  aria-label="Zoom product photograph"
                  class="block h-full w-full cursor-zoom-in"
                >
                  <img
                    [src]="activeImage()"
                    [alt]="item.name"
                    referrerpolicy="no-referrer"
                    (error)="mainImgError.set(true)"
                    class="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                </button>
                @if (item.images.length > 1) {
                  <button
                    type="button"
                    (click)="prevImage()"
                    aria-label="Previous product photograph"
                    class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <mat-icon class="!text-[20px]">chevron_left</mat-icon>
                  </button>
                  <button
                    type="button"
                    (click)="nextImage()"
                    aria-label="Next product photograph"
                    class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <mat-icon class="!text-[20px]">chevron_right</mat-icon>
                  </button>
                  <span class="pointer-events-none absolute bottom-3 right-3 bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white tabular-nums">
                    {{ selectedImageIdx() + 1 }} / {{ item.images.length }}
                  </span>
                }
              } @else {
                <div class="flex h-full w-full flex-col items-center justify-center bg-white p-10 text-center">
                  <div class="h-32 w-32">
                    <app-category-motif [motif]="categoryMotif()" />
                  </div>
                  <p class="mt-3 text-sm text-[#0F2420]/65">
                    Showroom Photograph Pending — Enquire via WhatsApp for live images
                  </p>
                </div>
              }
            </div>

            @if (item.images.length > 1) {
              <div class="grid grid-cols-4 sm:grid-cols-5 gap-3">
                @for (imgUrl of item.images; track imgUrl; let idx = $index) {
                  <button
                    type="button"
                    (click)="selectImage(idx)"
                    [class]="
                      selectedImageIdx() === idx
                        ? 'aspect-square overflow-hidden border-2 border-[#135347] bg-[#0A1916] cursor-pointer'
                        : 'aspect-square overflow-hidden border border-[#0F2420]/15 bg-[#0A1916] opacity-75 hover:opacity-100 cursor-pointer'
                    "
                  >
                    <img
                      [src]="imgUrl"
                      [alt]="item.name + ' view ' + (idx + 1)"
                      referrerpolicy="no-referrer"
                      class="pointer-events-none h-full w-full object-cover"
                    />
                  </button>
                }
              </div>
            }
          </div>

          <!-- Right: Contiguous Product & Enquiry Module -->
          <div class="lg:col-span-5 bg-white border border-[#0F2420]/10 p-6 sm:p-8 lg:sticky lg:top-24">
            <div class="flex items-center gap-2 text-xs text-[#135347] font-semibold uppercase tracking-wider">
              <span>{{ categoryName() }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ item.metalType }}</span>
            </div>

            <h1 class="mt-2 font-editorial text-3xl sm:text-4xl font-semibold leading-tight text-[#0F2420]">
              {{ item.name }}
            </h1>

            <div class="mt-4 flex items-baseline justify-between border-y border-[#0F2420]/10 py-4 gap-4">
              <div>
                <p class="text-xs text-[#0F2420]/55 uppercase tracking-wider">Price</p>
                <p class="mt-0.5 text-xl font-semibold text-[#0F2420] tabular-nums">
                  {{ item.price ? item.price : 'Price on Request' }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs text-[#0F2420]/55 uppercase tracking-wider">Availability</p>
                <p
                  [class]="
                    item.available
                      ? 'mt-0.5 text-sm font-semibold text-[#0F2420]'
                      : 'mt-0.5 text-sm font-semibold text-[#135347]'
                  "
                >
                  {{ item.available ? 'Available in Showroom' : 'Currently Unavailable' }}
                </p>
              </div>
            </div>

            <p class="mt-5 text-sm leading-relaxed text-[#0F2420]/80">
              {{ item.description }}
            </p>

            <!-- Verified Specifications (Only rendered when supplied) -->
            <dl class="mt-6 space-y-2.5 border-t border-[#0F2420]/10 pt-5 text-sm">
              <div class="flex justify-between gap-4">
                <dt class="text-[#0F2420]/60">Category</dt>
                <dd class="font-medium text-[#0F2420]">{{ categoryName() }}</dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-[#0F2420]/60">Metal Type</dt>
                <dd class="font-medium text-[#0F2420]">{{ item.metalType }}</dd>
              </div>
              @if (item.purity) {
                <div class="flex justify-between gap-4">
                  <dt class="text-[#0F2420]/60">Purity</dt>
                  <dd class="font-medium text-[#0F2420]">{{ item.purity }}</dd>
                </div>
              }
              @if (item.weight) {
                <div class="flex justify-between gap-4">
                  <dt class="text-[#0F2420]/60">Weight</dt>
                  <dd class="font-medium text-[#0F2420] tabular-nums">{{ item.weight }}</dd>
                </div>
              }
              <div class="flex justify-between gap-4">
                <dt class="text-[#0F2420]/60">Photos Available</dt>
                <dd class="font-medium text-[#0F2420] tabular-nums">
                  {{ item.images.length }} {{ item.images.length === 1 ? 'view' : 'views' }}
                </dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-[#0F2420]/60">Showroom</dt>
                <dd class="font-medium text-[#0F2420] text-right">
                  {{ store.storeInfo().addressLine1 }}
                </dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-[#0F2420]/60">Contact</dt>
                <dd class="font-medium text-[#0F2420] tabular-nums text-right">
                  {{ store.storeInfo().phones.join(' / ') }}
                </dd>
              </div>
            </dl>

            <!-- Related Collections -->
            @if (item.secondaryCategories.length > 0) {
              <div class="mt-5 pt-4 border-t border-[#0F2420]/10">
                <p class="text-[11px] uppercase tracking-wider text-[#0F2420]/55 mb-2">
                  Also Listed Under
                </p>
                <div class="flex flex-wrap gap-2">
                  @for (sec of item.secondaryCategories; track sec) {
                    <a
                      [routerLink]="['/collections', sec]"
                      class="px-2.5 py-1 text-xs border border-[#0F2420]/15 bg-[#F4F6F3] text-[#0F2420]/80 hover:border-[#BA9449] hover:text-[#135347] transition-colors"
                    >
                      {{ store.getCategoryName(sec) }}
                    </a>
                  }
                </div>
              </div>
            }

            <!-- Verified Showroom Assurances -->
            <ul class="mt-5 space-y-2 border-t border-[#0F2420]/10 pt-5 text-xs text-[#0F2420]/75">
              <li class="flex items-center gap-2">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#BA9449]">verified</mat-icon>
                <span>916 BIS Hallmarked Gold showroom standard (confirm exact stamp on enquiry)</span>
              </li>
              <li class="flex items-center gap-2">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#BA9449]">swap_horiz</mat-icon>
                <span>Zero weight deduction on exchange or remaking</span>
              </li>
              <li class="flex items-center gap-2">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#BA9449]">savings</mat-icon>
                <span>Suvarna Vruddhi Yojana (12+1 monthly gold plan) available</span>
              </li>
            </ul>

            <!-- Direct WhatsApp CTA -->
            <div class="mt-7 flex flex-col sm:flex-row gap-3">
              <a
                [href]="whatsappHref()"
                target="_blank"
                rel="noopener noreferrer"
                class="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
              >
                <mat-icon class="!text-[18px]">chat</mat-icon>
                <span>Enquire on WhatsApp</span>
              </a>
              <a
                [href]="'tel:+91' + (store.storeInfo().phones[0] || '9370313109')"
                class="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors"
              >
                <mat-icon class="!text-[18px]">call</mat-icon>
                <span>Call Showroom</span>
              </a>
            </div>

            <!-- Inline Product Enquiry Form -->
            <div class="mt-8 border-t border-[#0F2420]/10 pt-6">
              <h2 class="font-editorial text-xl font-semibold text-[#0F2420]">
                Send Product Enquiry
              </h2>
              <p class="mt-1 text-xs text-[#0F2420]/65">
                Leave your contact details and our Manchar showroom team will respond with exact weight, gold rate, and availability.
              </p>

              @if (enquirySent()) {
                <div class="mt-4 bg-[#F4F6F3] border border-[#BA9449] p-4 text-sm text-[#0F2420] space-y-3">
                  <div>
                    <p class="font-semibold text-[#135347]">Enquiry Ready on WhatsApp</p>
                    <p class="mt-1 text-xs text-[#0F2420]/75">
                      Tap below if WhatsApp did not open automatically regarding {{ item.name }}.
                    </p>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <a
                      [href]="lastSubmittedWhatsappUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors"
                    >
                      <mat-icon class="!text-[15px]">chat</mat-icon>
                      <span>Open WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      (click)="enquirySent.set(false)"
                      class="px-3 py-2 text-xs font-medium border border-[#0F2420]/20 text-[#0F2420] cursor-pointer"
                    >
                      Edit Enquiry
                    </button>
                  </div>
                </div>
              } @else {
                <form [formGroup]="enquiryForm" class="mt-4 space-y-3">
                  <div>
                    <input
                      type="text"
                      formControlName="name"
                      placeholder="Your Full Name *"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      formControlName="phone"
                      placeholder="Phone / WhatsApp Number *"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                  <div>
                    <textarea
                      rows="3"
                      formControlName="message"
                      placeholder="Questions about weight, customization, or showroom visit..."
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                    ></textarea>
                  </div>
                  @if (enquiryError()) {
                    <p class="text-xs text-[#135347]">{{ enquiryError() }}</p>
                  }
                  <a
                    [href]="productFormWhatsappUrl()"
                    target="_blank"
                    rel="noopener noreferrer"
                    (click)="submitEnquiryViaWhatsapp($event)"
                    class="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn cursor-pointer"
                  >
                    <mat-icon class="!text-[16px]">chat</mat-icon>
                    <span>Send Enquiry on WhatsApp</span>
                  </a>
                </form>
              }
            </div>
          </div>
        </div>

        <!-- Related Products -->
        @if (relatedProducts().length > 0) {
          <section class="mt-16 pt-12 border-t border-[#0F2420]/10">
            <h2 class="font-editorial text-3xl font-semibold text-[#0F2420]">
              Related Designs
            </h2>
            <div class="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              @for (rel of relatedProducts(); track rel.id) {
                <app-product-card [product]="rel" />
              }
            </div>
          </section>
        }
      </section>

      <!-- Zoom Modal -->
      @if (zoomOpen() && activeImage()) {
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom"
          tabindex="0"
          class="fixed inset-0 z-50 bg-[#091815]/92 backdrop-blur-sm flex items-center justify-center p-4"
          (click)="zoomOpen.set(false)"
          (keydown.escape)="zoomOpen.set(false)"
        >
          <button
            type="button"
            (click)="zoomOpen.set(false); $event.stopPropagation()"
            aria-label="Close zoom view"
            class="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors cursor-pointer"
          >
            <mat-icon>close</mat-icon>
          </button>
          <div class="protected-media animate-modal overflow-hidden border border-[#BA9449]/30">
            <img
              [src]="activeImage()"
              [alt]="item.name"
              referrerpolicy="no-referrer"
              class="block max-h-[90vh] max-w-[92vw] object-contain"
            />
          </div>
        </div>
      }
    } @else {
      <section class="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 class="font-editorial text-4xl font-semibold text-[#0F2420]">
          Jewellery Piece Not Found
        </h1>
        <p class="mt-3 text-sm text-[#0F2420]/70">
          This piece may have been updated or moved in our showroom catalog.
        </p>
        <a
          routerLink="/collections"
          class="mt-6 inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold bg-[#135347] text-white"
        >
          <span>Browse All Collections</span>
        </a>
      </section>
    }
  `,
})
export class ProductDetailPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly fb = inject(FormBuilder);

  readonly productId = signal<string>('');
  readonly selectedImageIdx = signal<number>(0);
  readonly mainImgError = signal<boolean>(false);
  readonly zoomOpen = signal<boolean>(false);
  readonly enquirySent = signal<boolean>(false);
  readonly enquiryError = signal<string>('');
  readonly lastSubmittedWhatsappUrl = signal<string>('');

  readonly enquiryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    message: ['I would like to know more about this piece.', [Validators.required]],
  });

  private readonly enquiryFormValues = toSignal(this.enquiryForm.valueChanges, {
    initialValue: this.enquiryForm.getRawValue(),
  });

  readonly product = computed(() => this.store.getProductById(this.productId()));
  readonly categoryName = computed(() =>
    this.product() ? this.store.getCategoryName(this.product()!.categorySlug) : '',
  );
  readonly categoryMotif = computed(() => {
    const slug = this.product()?.categorySlug || 'gold';
    return this.store.getCategoryBySlug(slug)?.motif || 'gold';
  });
  readonly activeImage = computed(() => {
    const imgs = this.product()?.images || [];
    return imgs[this.selectedImageIdx()] || imgs[0] || '';
  });
  readonly relatedProducts = computed(() => {
    const item = this.product();
    return item ? this.store.getRelatedProducts(item, 3) : [];
  });
  readonly whatsappHref = computed(() => {
    const item = this.product();
    return this.store.buildWhatsAppUrl(
      item
        ? `Namaste Uttambhagya Jewellers LLP, I am interested in "${item.name}" (${this.categoryName()}). Could you share weight and current price details?`
        : undefined,
    );
  });

  readonly productFormWhatsappUrl = computed(() => {
    const item = this.product();
    const val = this.enquiryFormValues();
    const lines = [
      'Namaste Uttambhagya Jewellers LLP,',
      item ? `Product Enquiry: ${item.name} (${this.categoryName()})` : 'Product Enquiry:',
      val.name ? `Name: ${val.name.trim()}` : '',
      val.phone ? `Phone: ${val.phone.trim()}` : '',
      val.message ? `Message: ${val.message.trim()}` : '',
    ].filter(Boolean);
    return this.store.buildWhatsAppUrl(lines.join('\n'));
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') || '';
      this.productId.set(id);
      this.selectedImageIdx.set(0);
      this.mainImgError.set(false);
      this.enquirySent.set(false);
      const item = this.store.getProductById(id);
      if (item) {
        this.seo.updatePageMeta(
          item.name,
          `${item.name} in ${item.metalType} at Uttambhagya Jewellers LLP, Manchar, Pune.`,
        );
      }
    });
  }

  selectImage(index: number): void {
    this.selectedImageIdx.set(index);
    this.mainImgError.set(false);
  }

  prevImage(): void {
    const len = this.product()?.images?.length || 0;
    if (len < 2) return;
    this.selectedImageIdx.update((idx) => (idx - 1 + len) % len);
    this.mainImgError.set(false);
  }

  nextImage(): void {
    const len = this.product()?.images?.length || 0;
    if (len < 2) return;
    this.selectedImageIdx.update((idx) => (idx + 1) % len);
    this.mainImgError.set(false);
  }

  submitEnquiryViaWhatsapp(event: MouseEvent): void {
    if (this.enquiryForm.invalid) {
      event.preventDefault();
      this.enquiryForm.markAllAsTouched();
      this.enquiryError.set('Please enter your name, phone number, and message.');
      return;
    }
    const item = this.product();
    const val = this.enquiryForm.getRawValue();
    this.enquiryError.set('');
    this.lastSubmittedWhatsappUrl.set(this.productFormWhatsappUrl());
    this.enquirySent.set(true);

    void this.store
      .submitEnquiry({
        name: val.name,
        phone: val.phone,
        productId: item?.id,
        productName: item?.name,
        message: val.message,
      })
      .catch(() => {
        // WhatsApp remains the primary submission channel
      });
  }
}

import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-gallery',
  imports: [RouterLink, MatIconModule, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <div class="flex items-center gap-2 text-xs text-[#DBC187]">
            <a routerLink="/" class="hover:underline">Home</a>
            <span aria-hidden="true">/</span>
            <span>Gallery</span>
          </div>
          <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
            Showroom & Instagram Gallery
          </h1>
          <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
            Visual chronicle from our Manchar showroom — real photographs of our bridal necklaces, rings, festive bangles, and storefront.
          </p>
        </div>
        <a
          [href]="store.storeInfo().instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#BA9449] text-[#0F2420] hover:bg-[#DBC187] transition-colors whitespace-nowrap shrink-0 gold-shimmer-btn"
        >
          <mat-icon class="!text-[16px]">photo_camera</mat-icon>
          <span>{{ store.storeInfo().instagramHandle }}</span>
        </a>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div appScrollReveal class="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        @for (photo of store.gallery(); track photo.id) {
          <button
            type="button"
            (click)="lightboxPhoto.set(photo.imageUrl)"
            class="protected-media card-silk group relative aspect-[4/3] overflow-hidden bg-[#0F2420] border border-[#0F2420]/10 text-left cursor-pointer"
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

    @if (lightboxPhoto()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Gallery image preview"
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
        <div class="protected-media animate-modal overflow-hidden border border-[#BA9449]/30">
          <img
            [src]="lightboxPhoto()"
            alt="Showroom preview"
            referrerpolicy="no-referrer"
            class="block max-h-[88vh] max-w-[92vw] object-contain"
          />
        </div>
      </div>
    }
  `,
})
export class GalleryPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);

  readonly lightboxPhoto = signal<string | null>(null);

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Showroom & Instagram Gallery',
      'Browse real showroom and jewellery photographs from Uttambhagya Jewellers LLP, Manchar, Pune.',
    );
  }
}

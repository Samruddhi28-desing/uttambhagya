import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {GoogleReview, GoogleReviewsResponse} from '../../models/store.models';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-testimonials',
  imports: [RouterLink, MatIconModule, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div class="flex items-center gap-2 text-xs text-[#DBC187]">
            <a routerLink="/" class="hover:underline">Home</a>
            <span aria-hidden="true">/</span>
            <span>Reviews</span>
          </div>
          <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
            Google Maps Reviews
          </h1>
          <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
            Real reviews from families across Manchar, Ambegaon, and Pune who visited Uttambhagya Jewellers LLP.
          </p>
        </div>

        <div class="flex flex-wrap gap-3 shrink-0">
          <a
            [href]="googleReviewsUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#BA9449] text-[#0F2420] hover:bg-[#DBC187] transition-colors whitespace-nowrap gold-shimmer-btn"
          >
            <mat-icon class="!text-[16px]">reviews</mat-icon>
            <span>Read on Google Maps</span>
          </a>
          <a
            [href]="writeReviewUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border border-[#DBC187]/50 text-[#F4F6F3] hover:border-[#DBC187] transition-colors whitespace-nowrap"
          >
            <mat-icon class="!text-[16px]">rate_review</mat-icon>
            <span>Write a Review</span>
          </a>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <!-- Live Google Maps Reviews Section -->
      <div class="animate-reveal">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F2420]/10 pb-5">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
              Verified Google Maps Listing
            </p>
            <h2 class="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0F2420]">
              Customer Reviews from Google Maps
            </h2>
          </div>

          @if (ratingValue() !== null) {
            <div class="inline-flex items-center gap-3 bg-white border border-[#BA9449]/40 px-4 py-2.5 self-start">
              <div class="flex items-center gap-1 text-[#BA9449]">
                <mat-icon class="!text-[20px]">star</mat-icon>
                <span class="text-lg font-semibold text-[#0F2420] tabular-nums">
                  {{ ratingValue()!.toFixed(1) }}
                </span>
              </div>
              <span class="text-xs text-[#0F2420]/65 tabular-nums">
                ({{ googleData()?.userRatingCount || 0 }} Google reviews)
              </span>
            </div>
          }
        </div>

        @if (loading()) {
          <div class="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (slot of [1, 2, 3]; track slot) {
              <div class="bg-white border border-[#0F2420]/10 p-6 animate-pulse space-y-4">
                <div class="flex items-center gap-3">
                  <div class="h-10 w-10 rounded-full bg-[#E6ECE8]"></div>
                  <div class="space-y-2 flex-1">
                    <div class="h-3 w-28 bg-[#E6ECE8]"></div>
                    <div class="h-2.5 w-20 bg-[#E6ECE8]"></div>
                  </div>
                </div>
                <div class="space-y-2">
                  <div class="h-3 w-full bg-[#E6ECE8]"></div>
                  <div class="h-3 w-5/6 bg-[#E6ECE8]"></div>
                </div>
              </div>
            }
          </div>
        } @else if (googleReviews().length > 0) {
          <div class="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (review of googleReviews(); track review.authorName + '-' + (review.relativePublishTimeDescription || '')) {
              <article class="card-silk flex flex-col justify-between bg-white border border-[#0F2420]/10 p-6">
                <div>
                  <!-- Required Author Attribution -->
                  <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      @if (review.authorPhotoUri && !failedAvatars()[reviewKey(review)]) {
                        <img
                          [src]="review.authorPhotoUri"
                          [alt]="review.authorName"
                          referrerpolicy="no-referrer"
                          (error)="markAvatarFailed(reviewKey(review))"
                          class="h-10 w-10 rounded-full object-cover border border-[#0F2420]/10 shrink-0"
                        />
                      } @else {
                        <div class="h-10 w-10 rounded-full bg-[#135347] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                          {{ review.authorName.charAt(0).toUpperCase() }}
                        </div>
                      }
                      <div class="min-w-0">
                        @if (review.authorUri) {
                          <a
                            [href]="review.authorUri"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="block text-sm font-semibold text-[#0F2420] hover:text-[#135347] truncate"
                          >
                            {{ review.authorName }}
                          </a>
                        } @else {
                          <p class="text-sm font-semibold text-[#0F2420] truncate">
                            {{ review.authorName }}
                          </p>
                        }
                        @if (review.relativePublishTimeDescription) {
                          <p class="text-[11px] text-[#0F2420]/55">
                            {{ review.relativePublishTimeDescription }}
                          </p>
                        }
                      </div>
                    </div>

                    <div class="flex items-center gap-0.5 text-[#BA9449] shrink-0" [attr.aria-label]="review.rating + ' out of 5 stars'">
                      @for (star of stars; track star) {
                        <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">
                          {{ star <= review.rating ? 'star' : 'star_border' }}
                        </mat-icon>
                      }
                    </div>
                  </div>

                  @if (review.text) {
                    <p class="mt-4 text-sm leading-relaxed text-[#0F2420]/80">
                      {{ review.text }}
                    </p>
                  }
                </div>

                <!-- Required direct access link to Google Maps source review -->
                <div class="mt-5 pt-3 border-t border-[#0F2420]/8 flex items-center justify-between gap-2 text-[11px]">
                  <a
                    [href]="review.googleMapsUri || googleReviewsUrl()"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 font-semibold text-[#135347] hover:underline"
                  >
                    <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">open_in_new</mat-icon>
                    <span>View on Google Maps</span>
                  </a>
                  @if (review.flagContentUri) {
                    <a
                      [href]="review.flagContentUri"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-[#0F2420]/45 hover:text-[#0F2420]/75"
                    >
                      Report
                    </a>
                  }
                </div>
              </article>
            }
          </div>
          <p class="mt-5 text-[11px] text-[#0F2420]/55">
            Verified customer reviews from Google Maps. Tap any review to view or report it on Google Maps.
          </p>
        } @else {
          <div class="mt-8 bg-white border border-[#BA9449]/35 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="max-w-2xl space-y-2">
              <div class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#135347]">
                <mat-icon class="!text-[18px]">star</mat-icon>
                <span>Google Maps Listing</span>
              </div>
              <h3 class="font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420]">
                Read Customer Reviews on Google Maps
              </h3>
              <p class="text-sm leading-relaxed text-[#0F2420]/75">
                Reviews could not be loaded right now. Tap below to explore all verified customer feedback directly on our official Google Maps listing.
              </p>
            </div>
            <div class="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
              <a
                [href]="googleReviewsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors whitespace-nowrap gold-shimmer-btn"
              >
                <mat-icon class="!text-[16px]">reviews</mat-icon>
                <span>Open Google Maps Reviews</span>
              </a>
              <a
                [href]="writeReviewUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors whitespace-nowrap"
              >
                <mat-icon class="!text-[16px]">rate_review</mat-icon>
                <span>Leave a Google Review</span>
              </a>
              <button
                type="button"
                (click)="retryLoad()"
                class="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors whitespace-nowrap cursor-pointer"
              >
                <mat-icon class="!text-[16px]">refresh</mat-icon>
                <span>Retry Loading Reviews</span>
              </button>
            </div>
          </div>
        }
      </div>

      <!-- CTA Box -->
      <div appScrollReveal class="bg-white border border-[#0F2420]/10 p-8 sm:p-10 text-center max-w-3xl mx-auto">
        <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
          Visit & Experience
        </p>
        <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
          Share Your Moment With Us
        </h2>
        <p class="mt-3 text-sm text-[#0F2420]/75">
          Planning a wedding, milestone gift, or showroom visit? Reach our Manchar team directly on WhatsApp or visit our contact page.
        </p>
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            [href]="whatsappHref()"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
          >
            <mat-icon class="!text-[16px]">chat</mat-icon>
            <span>Message on WhatsApp</span>
          </a>
          <a
            routerLink="/contact"
            class="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/25 text-[#0F2420] hover:border-[#BA9449] transition-colors"
          >
            <mat-icon class="!text-[16px]">mail</mat-icon>
            <span>Send an Enquiry</span>
          </a>
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly stars = [1, 2, 3, 4, 5];
  readonly googleData = signal<GoogleReviewsResponse | null>(this.store.googleReviewsState());
  readonly loading = signal<boolean>(!this.store.googleReviewsState()?.available);
  readonly failedAvatars = signal<Record<string, boolean>>({});

  readonly googleReviews = computed(() => this.googleData()?.reviews || []);
  readonly ratingValue = computed<number | null>(() => {
    const rating = this.googleData()?.rating;
    return typeof rating === 'number' && Number.isFinite(rating) ? rating : null;
  });
  readonly googleReviewsUrl = computed(
    () =>
      this.googleData()?.reviewsUri ||
      this.googleData()?.googleMapsUri ||
      this.store.storeInfo().mapUrl ||
      'https://share.google/JYOWfkQmNNIbPhpCI',
  );
  readonly writeReviewUrl = computed(
    () =>
      this.googleData()?.writeAReviewUri ||
      this.googleData()?.googleMapsUri ||
      this.store.storeInfo().mapUrl ||
      'https://share.google/JYOWfkQmNNIbPhpCI',
  );
  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Google Maps Reviews',
      'Read Google Maps reviews for Uttambhagya Jewellers LLP in Manchar, Pune.',
    );
    const existing = this.store.googleReviewsState();
    if (existing?.available && existing.reviews.length > 0) {
      this.googleData.set(existing);
      this.loading.set(false);
      return;
    }
    if (existing) {
      this.googleData.set(existing);
    }
    if (isPlatformBrowser(this.platformId)) {
      void this.loadReviews(false);
    } else {
      this.loading.set(false);
    }
  }

  reviewKey(review: GoogleReview): string {
    return `${review.authorName}-${review.relativePublishTimeDescription || ''}`;
  }

  markAvatarFailed(key: string): void {
    this.failedAvatars.update((prev) => ({...prev, [key]: true}));
  }

  retryLoad(): void {
    void this.loadReviews(true);
  }

  private async loadReviews(forceRefresh: boolean): Promise<void> {
    if (!this.googleData()?.available) {
      this.loading.set(true);
    }
    try {
      const data = await this.store.fetchGoogleReviews(forceRefresh);
      this.googleData.set(data);
    } catch {
      this.googleData.set({
        available: false,
        reason: 'error',
        googleMapsUri:
          this.store.storeInfo().mapUrl || 'https://share.google/JYOWfkQmNNIbPhpCI',
        reviews: [],
      });
    } finally {
      this.loading.set(false);
    }
  }
}

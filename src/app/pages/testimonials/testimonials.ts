import {ChangeDetectionStrategy, Component, computed, inject, OnInit} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-testimonials',
  imports: [RouterLink, MatIconModule, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Testimonials</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Patron Reflections
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
          Cherished by families across Manchar, Ambegaon, and Pune district for transparent purity, personal service, and timeless jewellery.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div appScrollReveal class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        @for (item of store.testimonials(); track item.id) {
          <blockquote class="card-silk flex flex-col justify-between bg-[#135347] text-[#F4F6F3] border border-[#BA9449]/30 p-8">
            <div>
              <mat-icon class="!text-[28px] text-[#DBC187]/80 mb-3">format_quote</mat-icon>
              <p class="font-editorial italic text-xl sm:text-2xl leading-relaxed text-[#F4F6F3]/95">
                "{{ item.quote }}"
              </p>
            </div>
            <footer class="mt-8 pt-4 border-t border-white/15 text-xs">
              <p class="font-semibold text-[#DBC187] text-sm">{{ item.customerName }}</p>
              <p class="mt-1 text-[#F4F6F3]/75">
                {{ item.location }} · {{ item.occasion }}
              </p>
            </footer>
          </blockquote>
        }
      </div>

      <div appScrollReveal class="mt-14 bg-white border border-[#0F2420]/10 p-8 sm:p-10 text-center max-w-3xl mx-auto">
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

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Customer Testimonials',
      'Read reflections from families across Manchar, Ambegaon, and Pune who trust Uttambhagya Jewellers.',
    );
  }
}

import {ChangeDetectionStrategy, Component, inject, OnInit} from '@angular/core';
import {RouterLink} from '@angular/router';
import {OfferSlideshow} from '../../components/offer-slideshow/offer-slideshow';
import {SeoService} from '../../services/seo';

@Component({
  selector: 'app-offers',
  imports: [RouterLink, OfferSlideshow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Page Header -->
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Offers</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Showroom Offers & Schemes
        </h1>
        <p class="mt-3 text-sm sm:text-base text-[#F4F6F3]/80 max-w-2xl leading-relaxed">
          Explore our current festive making-charge offers, Suvarna Vruddhi monthly gold plan, and everyday purity guarantees at Uttambhagya Jewellers LLP, Manchar.
        </p>
      </div>
    </section>

    <app-offer-slideshow />
  `,
})
export class OffersPage implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Offers & Schemes',
      'Up to 50% off on making charges (1 Jan to 15 Jan), Suvarna Vruddhi Yojana (12+1), and purity guarantees at Uttambhagya Jewellers LLP, Manchar.',
    );
  }
}

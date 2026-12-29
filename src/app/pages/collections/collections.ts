import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {CategoryMotif} from '../../components/category-motif/category-motif';
import {ProductCard} from '../../components/product-card/product-card';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-collections',
  imports: [RouterLink, MatIconModule, ReactiveFormsModule, ProductCard, CategoryMotif],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Header Banner -->
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <a routerLink="/collections" class="hover:underline">Collections</a>
          @if (activeCategory()) {
            <span aria-hidden="true">/</span>
            <span>{{ activeCategory()!.name }}</span>
          }
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          {{ activeCategory()?.name || 'All Jewellery Collections' }}
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75 leading-relaxed">
          {{
            activeCategory()?.description ||
              'Explore all 12 curated departments at Uttambhagya Jewellers, Manchar — from 916 hallmarked gold and bridal ensembles to contemporary rings and daily wear.'
          }}
        </p>
      </div>
    </section>

    <!-- Category Navigation & Search Toolbar -->
    <section class="bg-white border-b border-[#0F2420]/10">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex flex-1 items-center gap-2 border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2 max-w-xl">
            <mat-icon class="text-[#BA9449] !text-[20px]">search</mat-icon>
            <input
              type="search"
              [formControl]="searchControl"
              (input)="onSearchInput()"
              placeholder="Search by jewellery name, stone, gold, bridal..."
              class="w-full bg-transparent text-sm text-[#0F2420] placeholder:text-[#0F2420]/45 focus:outline-none"
            />
            @if (searchText()) {
              <button
                type="button"
                (click)="clearSearch()"
                aria-label="Clear search"
                class="text-[#0F2420]/50 hover:text-[#0F2420] cursor-pointer"
              >
                <mat-icon class="!text-[18px]">close</mat-icon>
              </button>
            }
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select
              [formControl]="metalControl"
              (change)="selectedMetal.set(metalControl.value)"
              aria-label="Filter by metal"
              class="border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-xs font-medium text-[#0F2420] focus:outline-none focus:border-[#BA9449]"
            >
              <option value="all">All Metals</option>
              <option value="Gold">Gold</option>
              <option value="Diamond">Diamond</option>
              <option value="Silver">Silver</option>
            </select>

            <button
              type="button"
              (click)="onlyAvailable.set(!onlyAvailable())"
              [class]="
                onlyAvailable()
                  ? 'px-3.5 py-2 text-xs font-semibold bg-[#135347] text-white transition-colors cursor-pointer whitespace-nowrap'
                  : 'px-3.5 py-2 text-xs font-medium border border-[#0F2420]/15 text-[#0F2420] hover:border-[#135347] transition-colors cursor-pointer whitespace-nowrap'
              "
            >
              {{ onlyAvailable() ? 'Available Only: On' : 'Show Available Only' }}
            </button>
          </div>
        </div>

        <!-- 12 Category Tabs -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            (click)="navigateCategory('all')"
            [class]="
              activeSlug() === 'all'
                ? 'px-3.5 py-1.5 text-xs font-semibold bg-[#0F2420] text-white whitespace-nowrap shrink-0 cursor-pointer'
                : 'px-3.5 py-1.5 text-xs font-medium bg-[#F4F6F3] text-[#0F2420]/75 hover:text-[#135347] whitespace-nowrap shrink-0 cursor-pointer'
            "
          >
            All Categories
          </button>
          @for (cat of store.categories(); track cat.slug) {
            <button
              type="button"
              (click)="navigateCategory(cat.slug)"
              [class]="
                activeSlug() === cat.slug
                  ? 'px-3.5 py-1.5 text-xs font-semibold bg-[#135347] text-white whitespace-nowrap shrink-0 cursor-pointer'
                  : 'px-3.5 py-1.5 text-xs font-medium bg-[#F4F6F3] text-[#0F2420]/75 hover:text-[#135347] whitespace-nowrap shrink-0 cursor-pointer'
              "
            >
              {{ cat.name }}
            </button>
          }
        </div>
      </div>
    </section>

    <!-- Product Grid -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div class="flex items-center justify-between mb-8 text-xs text-[#0F2420]/65">
        <p class="tabular-nums">
          Showing {{ filteredProducts().length }}
          {{ filteredProducts().length === 1 ? 'design' : 'designs' }}
          @if (activeCategory()) {
            in {{ activeCategory()!.name }}
          }
        </p>
        <a
          [href]="categoryWhatsappHref()"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 font-medium text-[#135347] hover:underline"
        >
          <mat-icon class="!text-[15px]">chat</mat-icon>
          <span>Request Showroom Photos via WhatsApp</span>
        </a>
      </div>

      @if (filteredProducts().length > 0) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          @for (item of filteredProducts(); track item.id) {
            <app-product-card [product]="item" />
          }
        </div>
      } @else {
        <div class="bg-white border border-[#0F2420]/10 p-10 sm:p-14 text-center max-w-2xl mx-auto">
          <div class="mx-auto h-24 w-24">
            <app-category-motif [motif]="activeCategory()?.motif || 'gold'" />
          </div>
          <h2 class="mt-4 font-editorial text-3xl font-semibold text-[#0F2420]">
            {{ activeCategory()?.name || 'Jewellery Collection' }} — Showroom Photographs Coming Soon
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-[#0F2420]/70">
            We display only authentic showroom pieces and real photographs from Uttambhagya Jewellers. Visit our Manchar showroom or message us on WhatsApp to see today's designs in this category.
          </p>
          <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              [href]="categoryWhatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors"
            >
              <mat-icon class="!text-[16px]">chat</mat-icon>
              <span>Request Designs on WhatsApp</span>
            </a>
            <a
              routerLink="/admin"
              class="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors"
            >
              <mat-icon class="!text-[16px]">add_a_photo</mat-icon>
              <span>Owner: Upload Photos</span>
            </a>
          </div>
        </div>
      }
    </section>
  `,
})
export class CollectionsPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  readonly activeSlug = signal<string>('all');
  readonly searchText = signal<string>('');
  readonly selectedMetal = signal<string>('all');
  readonly onlyAvailable = signal<boolean>(false);

  readonly searchControl = new FormControl('', {nonNullable: true});
  readonly metalControl = new FormControl('all', {nonNullable: true});

  readonly activeCategory = computed(() => {
    const slug = this.activeSlug();
    return slug === 'all' ? undefined : this.store.getCategoryBySlug(slug);
  });

  readonly filteredProducts = computed(() => {
    const base = this.store.getProductsByCategory(this.activeSlug());
    const q = this.searchText().trim().toLowerCase();
    const metal = this.selectedMetal();
    const availOnly = this.onlyAvailable();

    return base.filter((p) => {
      if (availOnly && !p.available) return false;
      if (metal !== 'all' && !p.metalType.toLowerCase().includes(metal.toLowerCase())) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.description} ${p.metalType} ${p.categorySlug} ${p.secondaryCategories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  readonly categoryWhatsappHref = computed(() => {
    const name = this.activeCategory()?.name || 'Jewellery Collection';
    return this.store.buildWhatsAppUrl(
      `Namaste Uttambhagya Jewellers, please share latest showroom designs and availability for ${name}.`,
    );
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || 'all';
      this.activeSlug.set(slug);
      const cat = this.store.getCategoryBySlug(slug);
      this.seo.updatePageMeta(
        cat ? cat.name : 'Jewellery Collections',
        cat
          ? cat.description
          : 'Browse all 12 jewellery categories at Uttambhagya Jewellers in Manchar, Pune.',
      );
    });

    this.route.queryParamMap.subscribe((qParams) => {
      const q = qParams.get('q') || '';
      if (q) {
        this.searchControl.setValue(q);
        this.searchText.set(q);
      }
    });
  }

  onSearchInput(): void {
    this.searchText.set(this.searchControl.value);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.searchText.set('');
  }

  navigateCategory(slug: string): void {
    if (slug === 'all') {
      void this.router.navigate(['/collections']);
    } else {
      void this.router.navigate(['/collections', slug]);
    }
  }
}

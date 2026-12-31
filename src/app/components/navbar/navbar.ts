import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {StoreService} from '../../services/store';
import {BrandLotus} from '../brand-lotus/brand-lotus';

interface NavLinkItem {
  label: string;
  route: string;
  exact?: boolean;
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, MatIconModule, ReactiveFormsModule, BrandLotus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showAnnouncement() && store.storeInfo().announcementText) {
      <div class="bg-[#135347] text-[#F4F6F3] text-xs py-1.5 px-4 flex items-center justify-between gap-4">
        <div class="w-5 shrink-0 hidden sm:block"></div>
        <p class="truncate text-center font-medium tracking-wide">
          {{ store.storeInfo().announcementText }}
        </p>
        <button
          type="button"
          (click)="showAnnouncement.set(false)"
          aria-label="Dismiss announcement"
          class="text-[#F4F6F3]/75 hover:text-white p-0.5 shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">close</mat-icon>
        </button>
      </div>
    }

    <header class="sticky top-0 z-40 bg-[#F4F6F3]/95 backdrop-blur-md border-b border-[#0F2420]/10">
      <div class="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-6">
        <!-- Zone 1: Single-line Brand Wordmark -->
        <a
          routerLink="/"
          class="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA9449]"
        >
          <app-brand-lotus [size]="36" />
          <span class="font-editorial text-lg lg:text-xl xl:text-2xl font-semibold tracking-tight text-[#0F2420]">
            Uttambhagya Jewellers
          </span>
        </a>

        <!-- Zone 2: All Page Names Directly Inside Header Bar -->
        <nav
          class="hidden md:flex flex-1 min-w-0 items-center justify-center gap-3 lg:gap-4 xl:gap-6 overflow-x-auto no-scrollbar text-[12px] lg:text-[13px] font-medium tracking-wide text-[#0F2420]/80 px-2"
          aria-label="Main navigation"
        >
          @for (item of navLinks; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="text-[#135347] nav-active font-semibold"
              [routerLinkActiveOptions]="{exact: item.exact === true}"
              class="nav-silk-link py-1.5 hover:text-[#135347] transition-colors whitespace-nowrap shrink-0"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Zone 3: Search trigger + WhatsApp CTA + Mobile Menu -->
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            (click)="toggleSearch()"
            aria-label="Search jewellery"
            class="inline-flex items-center justify-center w-9 h-9 text-[#0F2420]/80 hover:text-[#135347] transition-colors cursor-pointer"
          >
            <mat-icon class="!text-[20px]">{{ searchOpen() ? 'close' : 'search' }}</mat-icon>
          </button>

          <a
            [href]="whatsappHref()"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold tracking-wide bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors whitespace-nowrap shrink-0 gold-shimmer-btn"
          >
            <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">chat</mat-icon>
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            (click)="mobileMenuOpen.set(!mobileMenuOpen())"
            aria-label="Toggle navigation menu"
            class="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#0F2420] cursor-pointer"
          >
            <mat-icon>{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
          </button>
        </div>
      </div>

      <!-- Compact Single-Row Nav Strip for Narrow / Split-Pane Viewports -->
      <nav
        class="md:hidden border-t border-[#0F2420]/10 bg-[#F4F6F3] px-3 sm:px-5 h-10 flex items-center gap-4 overflow-x-auto no-scrollbar text-[12px] font-medium tracking-wide text-[#0F2420]/80"
        aria-label="Header page links"
      >
        @for (item of navLinks; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="text-[#135347] nav-active font-semibold"
            [routerLinkActiveOptions]="{exact: item.exact === true}"
            class="nav-silk-link py-1 hover:text-[#135347] transition-colors whitespace-nowrap shrink-0"
          >
            {{ item.label }}
          </a>
        }
      </nav>

      <!-- Expandable Search Bar -->
      @if (searchOpen()) {
        <div class="animate-reveal border-t border-[#0F2420]/10 bg-white px-4 sm:px-6 lg:px-8 py-4">
          <form (submit)="submitSearch($event)" class="mx-auto max-w-3xl flex items-center gap-3">
            <mat-icon class="text-[#BA9449]">search</mat-icon>
            <input
              type="search"
              [formControl]="searchControl"
              placeholder="Search gold rings, bridal necklace sets, mangalsutra, bangles..."
              class="flex-1 bg-transparent py-2 text-sm text-[#0F2420] placeholder:text-[#0F2420]/45 focus:outline-none"
            />
            <button
              type="submit"
              class="px-4 py-2 text-xs font-semibold bg-[#0F2420] text-white hover:bg-[#135347] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      }

      <!-- Mobile Navigation Drawer -->
      @if (mobileMenuOpen()) {
        <nav
          class="animate-reveal md:hidden border-t border-[#0F2420]/10 bg-[#F4F6F3] px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto"
          aria-label="Mobile navigation"
        >
          @for (item of navLinks; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="text-[#135347] font-semibold"
              [routerLinkActiveOptions]="{exact: item.exact === true}"
              (click)="mobileMenuOpen.set(false)"
              class="flex items-center justify-between py-2.5 px-2 text-sm font-medium text-[#0F2420] border-b border-[#0F2420]/8"
            >
              <span>{{ item.label }}</span>
              <mat-icon class="!text-[18px] text-[#BA9449]">chevron_right</mat-icon>
            </a>
          }
          <div class="pt-3">
            <a
              [href]="whatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold bg-[#135347] text-white"
            >
              <mat-icon class="!text-[16px]">chat</mat-icon>
              <span>WhatsApp Showroom Enquiry</span>
            </a>
          </div>
        </nav>
      }
    </header>
  `,
})
export class Navbar {
  readonly store = inject(StoreService);
  private readonly router = inject(Router);

  readonly showAnnouncement = signal(true);
  readonly searchOpen = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly searchControl = new FormControl('', {nonNullable: true});

  readonly navLinks: NavLinkItem[] = [
    {label: 'Home', route: '/', exact: true},
    {label: 'About', route: '/about'},
    {label: 'Collections', route: '/collections'},
    {label: 'Featured', route: '/featured'},
    {label: 'Offers', route: '/offers'},
    {label: 'Why Us', route: '/why-us'},
    {label: 'Gallery', route: '/gallery'},
    {label: 'Reviews', route: '/testimonials'},
    {label: 'Location', route: '/location'},
    {label: 'Contact', route: '/contact'},
  ];

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  toggleSearch(): void {
    this.searchOpen.update((v) => !v);
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const query = this.searchControl.value.trim();
    this.store.searchQuery.set(query);
    this.searchOpen.set(false);
    this.mobileMenuOpen.set(false);
    void this.router.navigate(['/collections'], {
      queryParams: query ? {q: query} : {},
    });
  }
}

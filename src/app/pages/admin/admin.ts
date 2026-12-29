import {DatePipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {JewelleryProduct} from '../../models/store.models';
import {BrandLotus} from '../../components/brand-lotus/brand-lotus';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

type AdminTab = 'products' | 'banners' | 'gallery' | 'store' | 'enquiries';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, DatePipe, BrandLotus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <app-brand-lotus [size]="52" />
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-[#BA9449] font-medium">
              Uttambhagya Jewellers · Showroom Management
            </p>
            <h1 class="mt-1 font-editorial text-3xl sm:text-4xl font-semibold text-white">
              Owner Admin Dashboard
            </h1>
          </div>
        </div>
        @if (store.isAdminAuthenticated()) {
          <div class="flex items-center gap-3">
            <a
              routerLink="/collections"
              class="px-4 py-2 text-xs font-medium border border-white/25 text-white hover:border-[#BA9449] transition-colors whitespace-nowrap"
            >
              View Live Catalog
            </a>
            <button
              type="button"
              (click)="store.logoutAdmin()"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="!text-[16px]">logout</mat-icon>
              <span>Sign Out</span>
            </button>
          </div>
        }
      </div>
    </section>

    @if (!store.isAdminAuthenticated()) {
      <!-- Admin Sign-In Screen -->
      <section class="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div class="bg-white border border-[#0F2420]/12 p-8">
          <div class="flex items-center gap-2 text-[#135347]">
            <mat-icon>lock</mat-icon>
            <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
              Owner Sign In
            </h2>
          </div>
          <p class="mt-2 text-sm text-[#0F2420]/70 leading-relaxed">
            Enter your showroom admin passcode to upload jewellery photographs, update prices and availability, manage banners, and edit store information.
          </p>

          <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="mt-6 space-y-4">
            <div>
              <label for="admin-passcode" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1.5">
                Admin Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                formControlName="passcode"
                placeholder="Enter showroom passcode"
                class="w-full border border-[#0F2420]/20 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
              />
            </div>

            @if (loginError()) {
              <p class="text-xs text-[#135347] font-medium">{{ loginError() }}</p>
            }

            <button
              type="submit"
              [disabled]="loggingIn()"
              class="w-full py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {{ loggingIn() ? 'Verifying...' : 'Unlock Admin Dashboard' }}
            </button>
          </form>

          <p class="mt-5 text-xs text-[#0F2420]/55 leading-relaxed border-t border-[#0F2420]/10 pt-4">
            Configured via server environment variable <code class="font-mono">ADMIN_ACCESS_CODE</code> (or updated inside Store Settings).
          </p>
        </div>
      </section>
    } @else {
      <!-- Authenticated Dashboard -->
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <!-- Tab Bar -->
        <div class="flex items-center gap-2 overflow-x-auto border-b border-[#0F2420]/12 pb-3 mb-8">
          <button
            type="button"
            (click)="activeTab.set('products')"
            [class]="tabClass('products')"
          >
            <mat-icon class="!text-[17px]">diamond</mat-icon>
            <span>Products ({{ store.products().length }})</span>
          </button>
          <button
            type="button"
            (click)="activeTab.set('banners')"
            [class]="tabClass('banners')"
          >
            <mat-icon class="!text-[17px]">view_carousel</mat-icon>
            <span>Homepage Banners</span>
          </button>
          <button
            type="button"
            (click)="activeTab.set('gallery')"
            [class]="tabClass('gallery')"
          >
            <mat-icon class="!text-[17px]">collections</mat-icon>
            <span>Gallery & Reviews</span>
          </button>
          <button
            type="button"
            (click)="openStoreTab()"
            [class]="tabClass('store')"
          >
            <mat-icon class="!text-[17px]">storefront</mat-icon>
            <span>Store & About Info</span>
          </button>
          <button
            type="button"
            (click)="openEnquiriesTab()"
            [class]="tabClass('enquiries')"
          >
            <mat-icon class="!text-[17px]">inbox</mat-icon>
            <span>Enquiries ({{ store.enquiries().length }})</span>
          </button>
        </div>

        @if (statusBanner()) {
          <div class="mb-6 bg-white border border-[#BA9449] px-4 py-3 text-sm text-[#0F2420] flex items-center justify-between gap-4">
            <span>{{ statusBanner() }}</span>
            <button
              type="button"
              (click)="statusBanner.set('')"
              class="text-xs font-semibold text-[#135347] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        }

        <!-- TAB 1: PRODUCTS -->
        @if (activeTab() === 'products') {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Product Editor Form -->
            <div class="lg:col-span-5 bg-white border border-[#0F2420]/10 p-6 sm:p-7">
              <div class="flex items-center justify-between border-b border-[#0F2420]/10 pb-4">
                <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                  {{ editingProductId() ? 'Edit Product' : 'Add New Jewellery Product' }}
                </h2>
                @if (editingProductId()) {
                  <button
                    type="button"
                    (click)="resetProductForm()"
                    class="text-xs font-semibold text-[#135347] hover:underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                }
              </div>

              <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="mt-5 space-y-4">
                <div>
                  <label for="prod-name" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                    Product Name *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    formControlName="name"
                    placeholder="e.g. 22K Traditional Laxmi Haar"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="prod-category" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Primary Category *
                    </label>
                    <select
                      id="prod-category"
                      formControlName="categorySlug"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                    >
                      @for (cat of store.categories(); track cat.slug) {
                        <option [value]="cat.slug">{{ cat.name }}</option>
                      }
                    </select>
                  </div>

                  <div>
                    <label for="prod-metal" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Metal Type *
                    </label>
                    <input
                      id="prod-metal"
                      type="text"
                      formControlName="metalType"
                      placeholder="Gold / Diamond / Silver"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-3">
                  <div>
                    <label for="prod-weight" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Weight (Optional)
                    </label>
                    <input
                      id="prod-weight"
                      type="text"
                      formControlName="weight"
                      placeholder="e.g. 12.5 g"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                  <div>
                    <label for="prod-purity" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Purity (Optional)
                    </label>
                    <input
                      id="prod-purity"
                      type="text"
                      formControlName="purity"
                      placeholder="e.g. 916 BIS"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                  <div>
                    <label for="prod-price" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Price (Optional)
                    </label>
                    <input
                      id="prod-price"
                      type="text"
                      formControlName="price"
                      placeholder="e.g. ₹85,000"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                    />
                  </div>
                </div>

                <div>
                  <label for="prod-desc" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                    Description
                  </label>
                  <textarea
                    id="prod-desc"
                    rows="3"
                    formControlName="description"
                    placeholder="Describe craftsmanship, stone details, occasion..."
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm focus:outline-none focus:border-[#135347]"
                  ></textarea>
                </div>

                <!-- Also show in additional categories -->
                <div>
                  <p class="text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-2">
                    Also Display In Categories (Optional)
                  </p>
                  <div class="flex flex-wrap gap-1.5">
                    @for (cat of store.categories(); track cat.slug) {
                      <button
                        type="button"
                        (click)="toggleSecondaryCategory(cat.slug)"
                        [class]="
                          selectedSecondaryCategories().includes(cat.slug)
                            ? 'px-2.5 py-1 text-[11px] font-semibold bg-[#135347] text-white cursor-pointer'
                            : 'px-2.5 py-1 text-[11px] bg-[#F4F6F3] border border-[#0F2420]/15 text-[#0F2420]/75 cursor-pointer'
                        "
                      >
                        {{ cat.name }}
                      </button>
                    }
                  </div>
                </div>

                <!-- Multi-Photo Upload -->
                <div>
                  <p class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-2">
                    Product Photographs (Multiple Allowed)
                  </p>
                  <label class="flex flex-col items-center justify-center border-2 border-dashed border-[#BA9449]/60 bg-[#F4F6F3] p-5 text-center cursor-pointer hover:border-[#135347] transition-colors">
                    <mat-icon class="text-[#135347]">add_a_photo</mat-icon>
                    <span class="mt-1.5 text-xs font-semibold text-[#0F2420]">
                      {{ uploadingPhotos() ? 'Uploading photos...' : 'Click to Upload Product Photos (JPG, PNG, WebP)' }}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      (change)="onProductFilesSelected($event)"
                      class="hidden"
                    />
                  </label>

                  @if (draftImages().length > 0) {
                    <div class="mt-3 grid grid-cols-3 gap-2.5">
                      @for (img of draftImages(); track img; let i = $index) {
                        <div class="relative border border-[#0F2420]/15 bg-[#0A1916] aspect-square overflow-hidden">
                          <img
                            [src]="img"
                            alt="Uploaded product"
                            referrerpolicy="no-referrer"
                            class="h-full w-full object-cover"
                          />
                          <div class="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-1 flex items-center justify-between text-[10px] text-white">
                            @if (i === 0) {
                              <span class="text-[#DBC187] font-semibold">Primary</span>
                            } @else {
                              <button
                                type="button"
                                (click)="makePrimaryImage(i)"
                                class="hover:text-[#DBC187] cursor-pointer"
                              >
                                Make 1st
                              </button>
                            }
                            <button
                              type="button"
                              (click)="removeDraftImage(i)"
                              class="text-red-300 hover:text-white cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </div>

                <!-- Toggles -->
                <div class="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" formControlName="available" class="accent-[#135347]" />
                    <span>Available</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" formControlName="isFeatured" class="accent-[#135347]" />
                    <span>Featured</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" formControlName="isBestSeller" class="accent-[#135347]" />
                    <span>Best Seller</span>
                  </label>
                </div>

                <button
                  type="submit"
                  [disabled]="savingProduct() || uploadingPhotos()"
                  class="w-full py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {{
                    savingProduct()
                      ? 'Saving...'
                      : editingProductId()
                        ? 'Update Product'
                        : 'Publish Product to Storefront'
                  }}
                </button>
              </form>
            </div>

            <!-- Existing Product Catalog Manager -->
            <div class="lg:col-span-7 space-y-4">
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Catalog Inventory ({{ store.products().length }})
              </h2>

              @for (item of store.products(); track item.id) {
                <div class="bg-white border border-[#0F2420]/10 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div class="flex items-center gap-4 min-w-0">
                    <div class="w-20 h-20 bg-[#0A1916] shrink-0 overflow-hidden border border-[#0F2420]/10">
                      @if (item.images[0]) {
                        <img
                          [src]="item.images[0]"
                          [alt]="item.name"
                          referrerpolicy="no-referrer"
                          class="h-full w-full object-cover"
                        />
                      }
                    </div>
                    <div class="min-w-0">
                      <p class="text-[11px] uppercase tracking-wider text-[#135347] font-semibold">
                        {{ store.getCategoryName(item.categorySlug) }} · {{ item.images.length }} photo(s)
                      </p>
                      <h3 class="font-editorial text-xl font-semibold text-[#0F2420] truncate">
                        {{ item.name }}
                      </h3>
                      <p class="text-xs text-[#0F2420]/65 tabular-nums mt-0.5">
                        {{ item.price || 'Price on Request' }}
                        @if (item.weight) {
                          · {{ item.weight }}
                        }
                        @if (item.purity) {
                          · {{ item.purity }}
                        }
                      </p>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      (click)="toggleAvailability(item)"
                      [class]="
                        item.available
                          ? 'px-3 py-1.5 text-xs font-medium bg-[#F4F6F3] border border-[#0F2420]/20 text-[#0F2420] cursor-pointer'
                          : 'px-3 py-1.5 text-xs font-medium bg-[#135347]/10 border border-[#135347]/30 text-[#135347] cursor-pointer'
                      "
                    >
                      {{ item.available ? 'Available' : 'Unavailable' }}
                    </button>
                    <button
                      type="button"
                      (click)="startEditProduct(item)"
                      class="px-3 py-1.5 text-xs font-medium bg-[#0F2420] text-white hover:bg-[#135347] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      (click)="deleteProduct(item.id)"
                      class="px-3 py-1.5 text-xs font-medium border border-red-300 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- TAB 2: HOMEPAGE BANNERS -->
        @if (activeTab() === 'banners') {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div class="lg:col-span-5 bg-white border border-[#0F2420]/10 p-6">
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Upload Homepage Hero Banner
              </h2>
              <form [formGroup]="bannerForm" (ngSubmit)="saveBanner()" class="mt-5 space-y-4">
                <div>
                  <label for="banner-title" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                    Hero Headline *
                  </label>
                  <input
                    id="banner-title"
                    type="text"
                    formControlName="title"
                    placeholder="Timeless Elegance. Forever Yours."
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label for="banner-subtitle" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                    Subheadline
                  </label>
                  <textarea
                    id="banner-subtitle"
                    rows="2"
                    formControlName="subtitle"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  ></textarea>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label for="banner-cta" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Button Label
                    </label>
                    <input
                      id="banner-cta"
                      type="text"
                      formControlName="ctaLabel"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label for="banner-link" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                      Destination Route
                    </label>
                    <input
                      id="banner-link"
                      type="text"
                      formControlName="ctaLink"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label class="flex flex-col items-center justify-center border-2 border-dashed border-[#BA9449]/60 bg-[#F4F6F3] p-4 text-center cursor-pointer">
                    <mat-icon class="text-[#135347]">upload</mat-icon>
                    <span class="mt-1 text-xs font-semibold">
                      {{ bannerImageUrl() ? 'Change Banner Photograph' : 'Upload Banner Photograph *' }}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      (change)="onBannerFileSelected($event)"
                      class="hidden"
                    />
                  </label>
                  @if (bannerImageUrl()) {
                    <img
                      [src]="bannerImageUrl()"
                      alt="Banner preview"
                      referrerpolicy="no-referrer"
                      class="mt-3 h-36 w-full object-cover border border-[#0F2420]/10"
                    />
                  }
                </div>
                <button
                  type="submit"
                  [disabled]="!bannerImageUrl() || savingBanner()"
                  class="w-full py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white disabled:opacity-50 cursor-pointer"
                >
                  Save & Activate Banner
                </button>
              </form>
            </div>

            <div class="lg:col-span-7 space-y-4">
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Existing Banners ({{ store.banners().length }})
              </h2>
              @for (b of store.banners(); track b.id) {
                <div class="bg-white border border-[#0F2420]/10 p-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div class="flex items-center gap-4">
                    <img
                      [src]="b.imageUrl"
                      [alt]="b.title"
                      referrerpolicy="no-referrer"
                      class="w-28 h-20 object-cover bg-[#0A1916]"
                    />
                    <div>
                      <p class="text-xs font-semibold text-[#135347]">
                        {{ b.active ? 'Active on Homepage' : 'Inactive' }}
                      </p>
                      <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">
                        {{ b.title }}
                      </h3>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      (click)="toggleBannerActive(b.id, !b.active)"
                      class="px-3 py-1.5 text-xs border border-[#0F2420]/20 cursor-pointer"
                    >
                      {{ b.active ? 'Pause' : 'Set Active' }}
                    </button>
                    <button
                      type="button"
                      (click)="store.deleteBanner(b.id)"
                      class="px-3 py-1.5 text-xs border border-red-300 text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- TAB 3: GALLERY & TESTIMONIALS -->
        @if (activeTab() === 'gallery') {
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <!-- Gallery Uploader -->
            <div class="space-y-6">
              <div class="bg-white border border-[#0F2420]/10 p-6">
                <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                  Add Showroom / Instagram Photo
                </h2>
                <form [formGroup]="galleryForm" (ngSubmit)="saveGalleryItem()" class="mt-4 space-y-3">
                  <input
                    type="text"
                    formControlName="caption"
                    placeholder="Photo caption"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    formControlName="tag"
                    placeholder="Tag (e.g. Bridal, Showroom, Rings)"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  />
                  <label class="flex items-center justify-center gap-2 border-2 border-dashed border-[#BA9449]/60 bg-[#F4F6F3] p-4 cursor-pointer text-xs font-semibold">
                    <mat-icon class="text-[#135347]">add_photo_alternate</mat-icon>
                    <span>{{ galleryImageUrl() ? 'Photo Ready (Click to Replace)' : 'Upload Gallery Image *' }}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      (change)="onGalleryFileSelected($event)"
                      class="hidden"
                    />
                  </label>
                  <button
                    type="submit"
                    [disabled]="!galleryImageUrl()"
                    class="w-full py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white disabled:opacity-50 cursor-pointer"
                  >
                    Add to Gallery
                  </button>
                </form>
              </div>

              <div class="grid grid-cols-2 gap-4">
                @for (g of store.gallery(); track g.id) {
                  <div class="bg-white border border-[#0F2420]/10 overflow-hidden">
                    <img
                      [src]="g.imageUrl"
                      [alt]="g.caption"
                      referrerpolicy="no-referrer"
                      class="h-36 w-full object-cover"
                    />
                    <div class="p-3 flex items-center justify-between gap-2">
                      <p class="text-xs font-medium truncate">{{ g.caption }}</p>
                      <button
                        type="button"
                        (click)="store.deleteGalleryItem(g.id)"
                        class="text-xs text-red-700 shrink-0 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Testimonials Manager -->
            <div class="space-y-6">
              <div class="bg-white border border-[#0F2420]/10 p-6">
                <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                  Add Customer Testimonial
                </h2>
                <form [formGroup]="testimonialForm" (ngSubmit)="saveTestimonial()" class="mt-4 space-y-3">
                  <input
                    type="text"
                    formControlName="customerName"
                    placeholder="Customer / Family Name *"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  />
                  <div class="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      formControlName="location"
                      placeholder="Location (e.g. Manchar)"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      formControlName="occasion"
                      placeholder="Occasion (e.g. Wedding)"
                      class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows="3"
                    formControlName="quote"
                    placeholder="Customer feedback quote *"
                    class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                  ></textarea>
                  <button
                    type="submit"
                    class="w-full py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white cursor-pointer"
                  >
                    Publish Testimonial
                  </button>
                </form>
              </div>

              <div class="space-y-3">
                @for (t of store.testimonials(); track t.id) {
                  <div class="bg-white border border-[#0F2420]/10 p-4 flex justify-between gap-4">
                    <div>
                      <p class="text-sm italic text-[#0F2420]">"{{ t.quote }}"</p>
                      <p class="mt-1 text-xs font-semibold text-[#135347]">
                        {{ t.customerName }} · {{ t.location }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="store.deleteTestimonial(t.id)"
                      class="text-xs text-red-700 self-start cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        <!-- TAB 4: STORE & ABOUT INFO -->
        @if (activeTab() === 'store') {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              [formGroup]="storeForm"
              (ngSubmit)="saveStoreInfo()"
              class="lg:col-span-8 bg-white border border-[#0F2420]/10 p-6 sm:p-8 space-y-5"
            >
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420] border-b border-[#0F2420]/10 pb-3">
                Showroom Contact & About Us Sections
              </h2>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="store-brand" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Brand Name</label>
                  <input id="store-brand" type="text" formControlName="brandName" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label for="store-tagline" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Tagline</label>
                  <input id="store-tagline" type="text" formControlName="tagline" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
              </div>

              <div>
                <label for="store-announce" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Top Announcement Bar</label>
                <input id="store-announce" type="text" formControlName="announcementText" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="store-addr1" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Address Line 1</label>
                  <input id="store-addr1" type="text" formControlName="addressLine1" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label for="store-addr2" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Address Line 2</label>
                  <input id="store-addr2" type="text" formControlName="addressLine2" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label for="store-phones" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Phones (comma-separated)</label>
                  <input id="store-phones" type="text" formControlName="phonesText" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label for="store-wa" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">WhatsApp Number (with 91)</label>
                  <input id="store-wa" type="text" formControlName="whatsappNumber" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label for="store-email" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Email</label>
                  <input id="store-email" type="email" formControlName="email" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="store-hours" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Business Hours</label>
                  <input id="store-hours" type="text" formControlName="businessHours" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label for="store-ig" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Instagram Profile URL</label>
                  <input id="store-ig" type="text" formControlName="instagramUrl" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm" />
                </div>
              </div>

              <div class="border-t border-[#0F2420]/10 pt-4 space-y-4">
                <h3 class="font-editorial text-xl font-semibold text-[#0F2420]">About Us Page Sections</h3>
                <div>
                  <label for="about-history" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Shop History</label>
                  <textarea id="about-history" rows="3" formControlName="shopHistory" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"></textarea>
                </div>
                <div>
                  <label for="about-founder" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Founder Introduction</label>
                  <textarea id="about-founder" rows="2" formControlName="founderIntro" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"></textarea>
                </div>
                <div>
                  <label for="about-philosophy" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Brand Philosophy</label>
                  <textarea id="about-philosophy" rows="2" formControlName="brandPhilosophy" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"></textarea>
                </div>
                <div>
                  <label for="about-craft" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Jewellery Craftsmanship</label>
                  <textarea id="about-craft" rows="2" formControlName="craftsmanship" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"></textarea>
                </div>
                <div>
                  <label for="about-rel" class="block text-xs font-semibold uppercase text-[#0F2420]/70 mb-1">Customer Relationships</label>
                  <textarea id="about-rel" rows="2" formControlName="customerRelationships" class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"></textarea>
                </div>
              </div>

              <button
                type="submit"
                class="px-6 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] cursor-pointer"
              >
                Save Store & About Information
              </button>
            </form>

            <!-- Security Passcode Change -->
            <div class="lg:col-span-4 bg-white border border-[#0F2420]/10 p-6">
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Update Admin Passcode
              </h2>
              <p class="mt-2 text-xs text-[#0F2420]/70">
                Change the showroom admin login passcode at any time.
              </p>
              <form [formGroup]="passcodeForm" (ngSubmit)="updatePasscode()" class="mt-4 space-y-3">
                <input
                  type="password"
                  formControlName="newPasscode"
                  placeholder="New passcode (min 6 chars)"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  class="w-full py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white cursor-pointer"
                >
                  Update Passcode
                </button>
              </form>
            </div>
          </div>
        }

        <!-- TAB 5: CUSTOMER ENQUIRIES -->
        @if (activeTab() === 'enquiries') {
          <div class="space-y-4">
            <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
              Customer Enquiries ({{ store.enquiries().length }})
            </h2>
            @if (store.enquiries().length === 0) {
              <div class="bg-white border border-[#0F2420]/10 p-10 text-center text-sm text-[#0F2420]/65">
                No customer enquiries submitted yet.
              </div>
            } @else {
              @for (enq of store.enquiries(); track enq.id) {
                <div class="bg-white border border-[#0F2420]/10 p-5 flex flex-col md:flex-row justify-between gap-4">
                  <div>
                    <div class="flex items-center gap-2 text-xs text-[#135347] font-semibold">
                      <span class="uppercase">{{ enq.status }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ enq.createdAt | date: 'medium' }}</span>
                    </div>
                    <h3 class="mt-1 font-editorial text-xl font-semibold text-[#0F2420]">
                      {{ enq.name }} — <span class="tabular-nums">{{ enq.phone }}</span>
                    </h3>
                    @if (enq.productName) {
                      <p class="mt-1 text-xs font-medium text-[#135347]">
                        Product: {{ enq.productName }}
                      </p>
                    }
                    <p class="mt-2 text-sm text-[#0F2420]/80">{{ enq.message }}</p>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 self-start shrink-0">
                    <button
                      type="button"
                      (click)="store.updateEnquiryStatus(enq.id, 'contacted')"
                      class="px-3 py-1.5 text-xs border border-[#0F2420]/20 cursor-pointer"
                    >
                      Mark Contacted
                    </button>
                    <button
                      type="button"
                      (click)="store.updateEnquiryStatus(enq.id, 'resolved')"
                      class="px-3 py-1.5 text-xs bg-[#0F2420] text-white cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              }
            }
          </div>
        }
      </section>
    }
  `,
})
export class AdminPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly fb = inject(FormBuilder);

  readonly activeTab = signal<AdminTab>('products');
  readonly statusBanner = signal<string>('');
  readonly loginError = signal<string>('');
  readonly loggingIn = signal<boolean>(false);

  readonly editingProductId = signal<string | null>(null);
  readonly uploadingPhotos = signal<boolean>(false);
  readonly savingProduct = signal<boolean>(false);
  readonly draftImages = signal<string[]>([]);
  readonly selectedSecondaryCategories = signal<string[]>([]);

  readonly bannerImageUrl = signal<string>('');
  readonly savingBanner = signal<boolean>(false);
  readonly galleryImageUrl = signal<string>('');

  readonly loginForm = this.fb.nonNullable.group({
    passcode: ['', [Validators.required]],
  });

  readonly productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    categorySlug: ['gold-jewellery', [Validators.required]],
    metalType: ['Gold', [Validators.required]],
    weight: [''],
    purity: [''],
    price: [''],
    description: [''],
    available: [true],
    isFeatured: [true],
    isBestSeller: [false],
  });

  readonly bannerForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    subtitle: [''],
    ctaLabel: ['Explore Collection'],
    ctaLink: ['/collections'],
  });

  readonly galleryForm = this.fb.nonNullable.group({
    caption: [''],
    tag: ['Showroom'],
  });

  readonly testimonialForm = this.fb.nonNullable.group({
    customerName: ['', [Validators.required]],
    location: ['Manchar, Pune'],
    occasion: ['Showroom Visit'],
    quote: ['', [Validators.required]],
  });

  readonly storeForm = this.fb.nonNullable.group({
    brandName: [''],
    tagline: [''],
    announcementText: [''],
    addressLine1: [''],
    addressLine2: [''],
    phonesText: [''],
    whatsappNumber: [''],
    email: [''],
    businessHours: [''],
    instagramUrl: [''],
    shopHistory: [''],
    founderIntro: [''],
    brandPhilosophy: [''],
    craftsmanship: [''],
    customerRelationships: [''],
  });

  readonly passcodeForm = this.fb.nonNullable.group({
    newPasscode: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Owner Admin Dashboard',
      'Manage Uttambhagya Jewellers product catalog, photographs, homepage banners, and store details.',
    );
  }

  tabClass(tab: AdminTab): string {
    return this.activeTab() === tab
      ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#135347] text-white whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-[#0F2420]/15 text-[#0F2420] hover:border-[#BA9449] whitespace-nowrap shrink-0 cursor-pointer';
  }

  async submitLogin(): Promise<void> {
    if (this.loginForm.invalid) return;
    this.loggingIn.set(true);
    this.loginError.set('');
    try {
      await this.store.loginAdmin(this.loginForm.getRawValue().passcode);
      this.loginForm.reset();
    } catch {
      this.loginError.set('Invalid passcode. Please check your ADMIN_ACCESS_CODE and try again.');
    } finally {
      this.loggingIn.set(false);
    }
  }

  async onProductFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (!files.length) return;
    this.uploadingPhotos.set(true);
    try {
      for (const file of files) {
        const url = await this.store.uploadImage(file);
        this.draftImages.update((imgs) => [...imgs, url]);
      }
      this.statusBanner.set(`Uploaded ${files.length} photograph(s).`);
    } catch {
      this.statusBanner.set('Photo upload failed. Please upload JPG, PNG, or WebP images under 10MB.');
    } finally {
      this.uploadingPhotos.set(false);
      input.value = '';
    }
  }

  makePrimaryImage(index: number): void {
    this.draftImages.update((imgs) => {
      const next = [...imgs];
      const [picked] = next.splice(index, 1);
      return picked ? [picked, ...next] : imgs;
    });
  }

  removeDraftImage(index: number): void {
    this.draftImages.update((imgs) => imgs.filter((_, i) => i !== index));
  }

  toggleSecondaryCategory(slug: string): void {
    this.selectedSecondaryCategories.update((list) =>
      list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug],
    );
  }

  startEditProduct(item: JewelleryProduct): void {
    this.editingProductId.set(item.id);
    this.productForm.patchValue({
      name: item.name,
      categorySlug: item.categorySlug,
      metalType: item.metalType,
      weight: item.weight || '',
      purity: item.purity || '',
      price: item.price || '',
      description: item.description,
      available: item.available,
      isFeatured: item.isFeatured,
      isBestSeller: item.isBestSeller,
    });
    this.draftImages.set([...item.images]);
    this.selectedSecondaryCategories.set([...item.secondaryCategories]);
  }

  resetProductForm(): void {
    this.editingProductId.set(null);
    this.productForm.reset({
      name: '',
      categorySlug: 'gold-jewellery',
      metalType: 'Gold',
      weight: '',
      purity: '',
      price: '',
      description: '',
      available: true,
      isFeatured: true,
      isBestSeller: false,
    });
    this.draftImages.set([]);
    this.selectedSecondaryCategories.set([]);
  }

  async saveProduct(): Promise<void> {
    if (this.productForm.invalid) return;
    this.savingProduct.set(true);
    try {
      const val = this.productForm.getRawValue();
      const payload = {
        ...val,
        secondaryCategories: this.selectedSecondaryCategories().filter(
          (c) => c !== val.categorySlug,
        ),
        images: this.draftImages(),
      };
      const editId = this.editingProductId();
      if (editId) {
        await this.store.updateProduct(editId, payload);
        this.statusBanner.set(`Updated "${val.name}".`);
      } else {
        await this.store.createProduct(payload);
        this.statusBanner.set(`Added "${val.name}" to the storefront.`);
      }
      this.resetProductForm();
    } catch {
      this.statusBanner.set('Failed to save product. Please verify your session.');
    } finally {
      this.savingProduct.set(false);
    }
  }

  async toggleAvailability(item: JewelleryProduct): Promise<void> {
    await this.store.updateProduct(item.id, {available: !item.available});
    this.statusBanner.set(
      `"${item.name}" marked as ${!item.available ? 'Available' : 'Unavailable'}.`,
    );
  }

  async deleteProduct(id: string): Promise<void> {
    await this.store.deleteProduct(id);
    if (this.editingProductId() === id) {
      this.resetProductForm();
    }
    this.statusBanner.set('Product removed from catalog.');
  }

  async onBannerFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const url = await this.store.uploadImage(file);
    this.bannerImageUrl.set(url);
    input.value = '';
  }

  async saveBanner(): Promise<void> {
    if (this.bannerForm.invalid || !this.bannerImageUrl()) return;
    this.savingBanner.set(true);
    try {
      const val = this.bannerForm.getRawValue();
      await this.store.createBanner({
        ...val,
        imageUrl: this.bannerImageUrl(),
        active: true,
      });
      this.bannerForm.reset({
        title: '',
        subtitle: '',
        ctaLabel: 'Explore Collection',
        ctaLink: '/collections',
      });
      this.bannerImageUrl.set('');
      this.statusBanner.set('Homepage banner uploaded and activated.');
    } finally {
      this.savingBanner.set(false);
    }
  }

  async toggleBannerActive(id: string, active: boolean): Promise<void> {
    await this.store.updateBanner(id, {active});
  }

  async onGalleryFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const url = await this.store.uploadImage(file);
    this.galleryImageUrl.set(url);
    input.value = '';
  }

  async saveGalleryItem(): Promise<void> {
    if (!this.galleryImageUrl()) return;
    const val = this.galleryForm.getRawValue();
    await this.store.createGalleryItem({
      imageUrl: this.galleryImageUrl(),
      caption: val.caption || 'Uttambhagya Jewellers',
      tag: val.tag || 'Showroom',
    });
    this.galleryForm.reset({caption: '', tag: 'Showroom'});
    this.galleryImageUrl.set('');
    this.statusBanner.set('Photo added to Showroom & Instagram Gallery.');
  }

  async saveTestimonial(): Promise<void> {
    if (this.testimonialForm.invalid) return;
    const val = this.testimonialForm.getRawValue();
    await this.store.createTestimonial(val);
    this.testimonialForm.reset({
      customerName: '',
      location: 'Manchar, Pune',
      occasion: 'Showroom Visit',
      quote: '',
    });
    this.statusBanner.set('Customer testimonial published.');
  }

  openStoreTab(): void {
    this.activeTab.set('store');
    const info = this.store.storeInfo();
    this.storeForm.patchValue({
      brandName: info.brandName,
      tagline: info.tagline,
      announcementText: info.announcementText,
      addressLine1: info.addressLine1,
      addressLine2: info.addressLine2,
      phonesText: info.phones.join(', '),
      whatsappNumber: info.whatsappNumber,
      email: info.email,
      businessHours: info.businessHours,
      instagramUrl: info.instagramUrl,
      shopHistory: info.about.shopHistory,
      founderIntro: info.about.founderIntro,
      brandPhilosophy: info.about.brandPhilosophy,
      craftsmanship: info.about.craftsmanship,
      customerRelationships: info.about.customerRelationships,
    });
  }

  async saveStoreInfo(): Promise<void> {
    const val = this.storeForm.getRawValue();
    const current = this.store.storeInfo();
    await this.store.updateStoreInfo({
      ...current,
      brandName: val.brandName,
      tagline: val.tagline,
      announcementText: val.announcementText,
      addressLine1: val.addressLine1,
      addressLine2: val.addressLine2,
      phones: val.phonesText
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      whatsappNumber: val.whatsappNumber,
      email: val.email,
      businessHours: val.businessHours,
      instagramUrl: val.instagramUrl,
      about: {
        shopHistory: val.shopHistory,
        founderIntro: val.founderIntro,
        brandPhilosophy: val.brandPhilosophy,
        craftsmanship: val.craftsmanship,
        customerRelationships: val.customerRelationships,
      },
    });
    this.statusBanner.set('Store details and About Us sections updated.');
  }

  async updatePasscode(): Promise<void> {
    if (this.passcodeForm.invalid) return;
    await this.store.changePasscode(this.passcodeForm.getRawValue().newPasscode);
    this.passcodeForm.reset();
    this.statusBanner.set('Admin passcode updated successfully.');
  }

  openEnquiriesTab(): void {
    this.activeTab.set('enquiries');
    void this.store.loadEnquiries();
  }
}

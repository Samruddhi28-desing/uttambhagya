import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {ShowroomMap} from '../../components/showroom-map/showroom-map';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-contact',
  imports: [MatIconModule, ReactiveFormsModule, ShowroomMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <p class="text-xs uppercase tracking-[0.22em] text-[#BA9449] font-medium">
          Showroom Contact & Directions
        </p>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Visit Uttambhagya Jewellers
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75">
          We welcome you to our Manchar showroom for bridal consultations, custom gold orders, Suvarna Vruddhi plans, and jewellery enquiries.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <!-- Contact Details & Map -->
        <div class="lg:col-span-7 space-y-8">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="bg-white border border-[#0F2420]/10 p-6">
              <div class="flex items-center gap-2 text-[#135347]">
                <mat-icon class="!text-[20px]">location_on</mat-icon>
                <h2 class="text-xs font-semibold uppercase tracking-wider">Showroom Address</h2>
              </div>
              <p class="mt-3 text-sm font-semibold text-[#0F2420]">
                {{ store.storeInfo().brandName }}
              </p>
              <p class="mt-1 text-sm text-[#0F2420]/75 leading-relaxed">
                {{ store.storeInfo().addressLine1 }}<br />
                {{ store.storeInfo().addressLine2 }}
              </p>
              <p class="mt-2 text-xs text-[#135347]">
                {{ store.storeInfo().marathiAddress }}
              </p>
            </div>

            <div class="bg-white border border-[#0F2420]/10 p-6">
              <div class="flex items-center gap-2 text-[#135347]">
                <mat-icon class="!text-[20px]">call</mat-icon>
                <h2 class="text-xs font-semibold uppercase tracking-wider">Phone & WhatsApp</h2>
              </div>
              <div class="mt-3 space-y-1.5 text-sm tabular-nums">
                @for (phone of store.storeInfo().phones; track phone) {
                  <a
                    [href]="'tel:+91' + phone"
                    class="block font-semibold text-[#0F2420] hover:text-[#135347]"
                  >
                    +91 {{ phone }}
                  </a>
                }
              </div>
              <p class="mt-3 text-xs text-[#0F2420]/70">
                Email: {{ store.storeInfo().email }}
              </p>
              <p class="mt-2 text-xs text-[#0F2420]/70">
                {{ store.storeInfo().businessHours }}
              </p>
            </div>
          </div>

          <!-- Interactive Google Map -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Showroom Location Map
              </h2>
              <a
                [href]="directionsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#135347] hover:underline"
              >
                <mat-icon class="!text-[16px]">directions</mat-icon>
                <span>Open Directions in Google Maps</span>
              </a>
            </div>
            <app-showroom-map
              [lat]="store.storeInfo().mapLat"
              [lng]="store.storeInfo().mapLng"
              [label]="store.storeInfo().brandName"
              [address]="store.storeInfo().addressLine1 + ', ' + store.storeInfo().addressLine2"
            />
          </div>
        </div>

        <!-- Contact Enquiry Form -->
        <div class="lg:col-span-5 bg-white border border-[#0F2420]/10 p-7 sm:p-9">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            Direct Message
          </p>
          <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
            Send an Enquiry
          </h2>
          <p class="mt-2 text-sm text-[#0F2420]/70">
            Have a question about bridal sets, custom designs, or the Suvarna Vruddhi monthly plan? Write to us below.
          </p>

          @if (submitted()) {
            <div class="mt-6 bg-[#F4F6F3] border border-[#BA9449] p-5">
              <p class="font-editorial text-xl font-semibold text-[#135347]">
                Thank You for Reaching Out
              </p>
              <p class="mt-2 text-sm text-[#0F2420]/80">
                Your enquiry has been saved for our Manchar showroom team. For immediate assistance, you can also message us directly on WhatsApp.
              </p>
              <button
                type="button"
                (click)="submitted.set(false)"
                class="mt-4 text-xs font-semibold text-[#135347] underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          } @else {
            <form [formGroup]="contactForm" (ngSubmit)="submit()" class="mt-6 space-y-4">
              <div>
                <label for="contact-name" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  formControlName="name"
                  placeholder="Enter your name"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                />
              </div>

              <div>
                <label for="contact-phone" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1.5">
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  formControlName="phone"
                  placeholder="e.g. 98XXXXXXXX"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                />
              </div>

              <div>
                <label for="contact-email" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  formControlName="email"
                  placeholder="you@example.com"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                />
              </div>

              <div>
                <label for="contact-message" class="block text-xs font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows="4"
                  formControlName="message"
                  placeholder="Tell us what jewellery or service you are looking for..."
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                ></textarea>
              </div>

              @if (errorMsg()) {
                <p class="text-xs text-[#135347]">{{ errorMsg() }}</p>
              }

              <button
                type="submit"
                [disabled]="submitting()"
                class="w-full py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white hover:bg-[#135347] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {{ submitting() ? 'Submitting...' : 'Submit Enquiry' }}
              </button>
            </form>
          }

          <div class="mt-6 pt-6 border-t border-[#0F2420]/10">
            <a
              [href]="whatsappHref()"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
            >
              <mat-icon class="!text-[18px]">chat</mat-icon>
              <span>Chat Instantly on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);
  readonly submitted = signal(false);
  readonly errorMsg = signal('');

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    email: [''],
    message: ['', [Validators.required, Validators.minLength(4)]],
  });

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());
  readonly directionsUrl = computed(() => {
    const info = this.store.storeInfo();
    return `https://www.google.com/maps/dir/?api=1&destination=${info.mapLat},${info.mapLng}`;
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Contact & Showroom Location',
      'Visit Uttambhagya Jewellers at Bazar Peth, Chawdi Chowk, Manchar, Pune. Call +91 9762971896 or +91 8329328051.',
    );
  }

  async submit(): Promise<void> {
    if (this.contactForm.invalid) {
      this.errorMsg.set('Please complete your name, phone number, and enquiry message.');
      return;
    }
    this.submitting.set(true);
    this.errorMsg.set('');
    try {
      const val = this.contactForm.getRawValue();
      await this.store.submitEnquiry({
        name: val.name,
        phone: val.phone,
        email: val.email || undefined,
        message: val.message,
      });
      this.submitted.set(true);
      this.contactForm.reset();
    } catch {
      this.errorMsg.set('Could not send your enquiry right now. Please try WhatsApp.');
    } finally {
      this.submitting.set(false);
    }
  }
}

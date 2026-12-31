import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ScrollReveal} from '../../directives/scroll-reveal';
import {SeoService} from '../../services/seo';
import {StoreService} from '../../services/store';

@Component({
  selector: 'app-contact',
  imports: [MatIconModule, ReactiveFormsModule, RouterLink, ScrollReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="animate-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Contact</span>
        </div>
        <h1 class="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-white">
          Contact Uttambhagya Jewellers LLP
        </h1>
        <p class="mt-3 max-w-2xl text-sm sm:text-base text-[#F4F6F3]/75">
          Fill in your enquiry below and send it straight to our Manchar showroom team on WhatsApp for quick replies on designs, weights, gold rates, and custom orders.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div appScrollReveal class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <!-- Contact Details & Location Link -->
        <div class="lg:col-span-6 space-y-6">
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
                <h2 class="text-xs font-semibold uppercase tracking-wider">Phone & Hours</h2>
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

          <!-- Link to dedicated Location Map tab -->
          <div class="card-silk bg-white border border-[#0F2420]/10 p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
                Interactive Map
              </p>
              <h2 class="mt-1.5 font-editorial text-2xl font-semibold text-[#0F2420]">
                Find Our Showroom on the Map
              </h2>
              <p class="mt-2 text-sm text-[#0F2420]/70">
                View our exact location at H. No. 331, Bazar Peth, Manchar and get turn-by-turn directions in our dedicated Location tab.
              </p>
            </div>
            <a
              routerLink="/location"
              class="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white hover:bg-[#135347] transition-colors whitespace-nowrap shrink-0"
            >
              <mat-icon class="!text-[16px]">map</mat-icon>
              <span>Open Location Tab</span>
            </a>
          </div>

          <div class="bg-[#135347] text-[#F4F6F3] p-7 border border-[#BA9449]/30">
            <p class="text-xs uppercase tracking-[0.2em] text-[#DBC187] font-medium">
              Direct Showroom Assistance
            </p>
            <h2 class="mt-2 font-editorial text-2xl font-semibold text-white">
              Prefer a Quick Call or Chat?
            </h2>
            <p class="mt-2 text-sm text-[#F4F6F3]/80">
              Speak directly with our showroom team for live gold rates, Suvarna Vruddhi plans, and bridal appointment timings.
            </p>
            <div class="mt-5 flex flex-wrap gap-3">
              <a
                [href]="whatsappHref()"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#BA9449] text-[#0F2420] hover:bg-[#DBC187] transition-colors gold-shimmer-btn"
              >
                <mat-icon class="!text-[16px]">chat</mat-icon>
                <span>Open WhatsApp</span>
              </a>
              <a
                [href]="'tel:+91' + (store.storeInfo().phones[0] || '9370313109')"
                class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border border-[#DBC187]/50 text-[#F4F6F3] hover:border-[#DBC187] transition-colors"
              >
                <mat-icon class="!text-[16px]">call</mat-icon>
                <span>Call Showroom</span>
              </a>
            </div>
          </div>
        </div>

        <!-- WhatsApp Enquiry Form -->
        <div class="lg:col-span-6 bg-white border border-[#0F2420]/10 p-7 sm:p-9">
          <p class="text-xs uppercase tracking-[0.2em] text-[#135347] font-semibold">
            WhatsApp Enquiry Form
          </p>
          <h2 class="mt-2 font-editorial text-3xl font-semibold text-[#0F2420]">
            Send Your Enquiry via WhatsApp
          </h2>
          <p class="mt-2 text-sm text-[#0F2420]/70">
            Enter your details below. Tapping the WhatsApp button opens a pre-filled message ready to send to our Manchar showroom.
          </p>

          @if (submitted()) {
            <div class="mt-6 bg-[#F4F6F3] border border-[#BA9449] p-6 space-y-4">
              <div>
                <p class="font-editorial text-2xl font-semibold text-[#135347]">
                  Enquiry Ready on WhatsApp
                </p>
                <p class="mt-2 text-sm text-[#0F2420]/80">
                  We have prepared your enquiry for WhatsApp. If WhatsApp did not open automatically, tap the button below.
                </p>
              </div>
              <div class="flex flex-wrap gap-3">
                <a
                  [href]="lastSubmittedUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn"
                >
                  <mat-icon class="!text-[16px]">chat</mat-icon>
                  <span>Open WhatsApp Message</span>
                </a>
                <button
                  type="button"
                  (click)="resetForm()"
                  class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border border-[#0F2420]/20 text-[#0F2420] hover:border-[#BA9449] transition-colors cursor-pointer"
                >
                  New Enquiry
                </button>
              </div>
            </div>
          } @else {
            <form [formGroup]="contactForm" class="mt-6 space-y-4">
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
                <p class="text-xs font-medium text-[#135347]">{{ errorMsg() }}</p>
              }

              <a
                [href]="enquiryWhatsappHref()"
                target="_blank"
                rel="noopener noreferrer"
                (click)="submitViaWhatsapp($event)"
                class="w-full inline-flex items-center justify-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors gold-shimmer-btn cursor-pointer"
              >
                <mat-icon class="!text-[18px]">chat</mat-icon>
                <span>Submit Enquiry on WhatsApp</span>
              </a>
            </form>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactPage implements OnInit {
  readonly store = inject(StoreService);
  private readonly seo = inject(SeoService);
  private readonly fb = inject(FormBuilder);

  readonly submitted = signal(false);
  readonly errorMsg = signal('');
  readonly lastSubmittedUrl = signal('');

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    email: [''],
    message: ['', [Validators.required, Validators.minLength(4)]],
  });

  private readonly formValues = toSignal(this.contactForm.valueChanges, {
    initialValue: this.contactForm.getRawValue(),
  });

  readonly whatsappHref = computed(() => this.store.buildWhatsAppUrl());

  readonly enquiryWhatsappHref = computed(() => {
    const val = this.formValues();
    const lines = [
      'Namaste Uttambhagya Jewellers LLP,',
      'I would like to submit an enquiry:',
      val.name ? `Name: ${val.name.trim()}` : '',
      val.phone ? `Phone: ${val.phone.trim()}` : '',
      val.email?.trim() ? `Email: ${val.email.trim()}` : '',
      val.message ? `Message: ${val.message.trim()}` : '',
    ].filter(Boolean);
    return this.store.buildWhatsAppUrl(lines.join('\n'));
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Contact & WhatsApp Enquiry',
      'Contact Uttambhagya Jewellers LLP at H. No. 331, Bazar Peth, Manchar, Pune. Submit your enquiry directly on WhatsApp.',
    );
  }

  submitViaWhatsapp(event: MouseEvent): void {
    if (this.contactForm.invalid) {
      event.preventDefault();
      this.contactForm.markAllAsTouched();
      this.errorMsg.set('Please enter your name, phone number, and enquiry message before sending on WhatsApp.');
      return;
    }

    this.errorMsg.set('');
    const val = this.contactForm.getRawValue();
    this.lastSubmittedUrl.set(this.enquiryWhatsappHref());
    this.submitted.set(true);

    // Record enquiry on backend in the background without blocking WhatsApp navigation
    void this.store
      .submitEnquiry({
        name: val.name,
        phone: val.phone,
        email: val.email || undefined,
        message: val.message,
      })
      .catch(() => {
        // WhatsApp navigation remains the primary submission channel
      });
  }

  resetForm(): void {
    this.contactForm.reset();
    this.submitted.set(false);
    this.errorMsg.set('');
  }
}

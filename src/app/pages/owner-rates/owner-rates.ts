import {ChangeDetectionStrategy, Component, effect, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {MetalRates} from '../../services/metal-rates';
import {SeoService} from '../../services/seo';

@Component({
  selector: 'app-owner-rates',
  imports: [RouterLink, MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-[#0F2420] text-[#F4F6F3] border-b border-[#BA9449]/25">
      <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <div class="flex items-center gap-2 text-xs text-[#DBC187]">
          <a routerLink="/" class="hover:underline">Home</a>
          <span aria-hidden="true">/</span>
          <span>Owner Rates</span>
        </div>
        <h1 class="mt-3 font-editorial text-3xl sm:text-4xl font-semibold text-white">
          Showroom Daily Rate Manager
        </h1>
        <p class="mt-2 text-sm text-[#F4F6F3]/75">
          Sign in once with your owner email and password. After that, you can edit rates directly on the homepage and they auto-save live for all customers.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      @if (!metalRates.authReady()) {
        <div class="bg-white border border-[#0F2420]/10 p-8 text-sm text-[#0F2420]/70">
          Checking owner device access...
        </div>
      } @else if (!metalRates.currentUser()) {
        <div class="bg-white border border-[#0F2420]/10 p-8 max-w-md mx-auto space-y-5">
          <div class="text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#135347]/10 text-[#135347]">
              <mat-icon class="!text-[26px]">mail_lock</mat-icon>
            </div>
            <h2 class="mt-3 font-editorial text-2xl font-semibold text-[#0F2420]">
              Owner Email Login
            </h2>
            <p class="mt-1.5 text-xs leading-relaxed text-[#0F2420]/70">
              Sign in once on this phone or computer. Once unlocked, your homepage rate cards become editable directly on screen with automatic live saving.
            </p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="signIn()" class="space-y-4">
            <label class="block">
              <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                Owner Email
              </span>
              <input
                type="email"
                autocomplete="email"
                formControlName="email"
                placeholder="Enter owner email"
                class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
              />
            </label>

            <label class="block">
              <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                Password
              </span>
              <div class="relative flex items-center">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  autocomplete="current-password"
                  formControlName="password"
                  placeholder="Enter password"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
                />
                <button
                  type="button"
                  (click)="showPassword.set(!showPassword())"
                  [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                  class="absolute right-2.5 text-[#0F2420]/55 hover:text-[#135347] cursor-pointer"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] leading-none">
                    {{ showPassword() ? 'visibility_off' : 'visibility' }}
                  </mat-icon>
                </button>
              </div>
            </label>

            @if (authNotice()) {
              <p class="text-xs font-medium text-[#135347]">{{ authNotice() }}</p>
            }
            @if (authError()) {
              <p class="text-xs text-red-700">{{ authError() }}</p>
            }

            <button
              type="submit"
              [disabled]="signingIn()"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <mat-icon class="!text-[16px]">login</mat-icon>
              <span>{{ signingIn() ? 'Signing in...' : 'Sign In with Email' }}</span>
            </button>

            <div class="text-center pt-1">
              <button
                type="button"
                (click)="resetPassword()"
                [disabled]="resetting()"
                class="text-xs font-medium text-[#135347] hover:underline disabled:opacity-50 cursor-pointer"
              >
                {{ resetting() ? 'Sending reset link...' : 'Forgot password?' }}
              </button>
            </div>
          </form>
        </div>
      } @else if (!metalRates.isAuthorizedOwner()) {
        <div class="bg-white border border-[#BA9449]/45 p-8 max-w-lg mx-auto text-center space-y-4">
          <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <mat-icon class="!text-[26px]">lock</mat-icon>
          </div>
          <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
            Owner Access Only
          </h2>
          <p class="text-sm text-[#0F2420]/75 leading-relaxed">
            You are signed in as <strong>{{ metalRates.currentUser()?.email }}</strong>, which is not authorized to update showroom rates. Please sign out and sign in with the authorized owner email.
          </p>
          <button
            type="button"
            (click)="signOut()"
            class="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#0F2420] text-white hover:bg-[#135347] transition-colors cursor-pointer"
          >
            <mat-icon class="!text-[16px]">logout</mat-icon>
            <span>Sign Out</span>
          </button>
        </div>
      } @else {
        <div class="bg-white border border-[#0F2420]/10 p-6 sm:p-8 space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2420]/10 pb-4">
            <div>
              <h2 class="font-editorial text-2xl font-semibold text-[#0F2420]">
                Update Published Showroom Rates
              </h2>
              <p class="text-xs text-[#0F2420]/65 mt-0.5">
                Unlocked for {{ metalRates.currentUser()?.email }} · Leave any field blank to show “On Request”.
              </p>
            </div>
            <button
              type="button"
              (click)="signOut()"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#0F2420]/20 text-[#0F2420] hover:border-[#0F2420]/45 hover:bg-[#F4F6F3] transition-colors cursor-pointer"
            >
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none">logout</mat-icon>
              <span>Log Out</span>
            </button>
          </div>

          <form [formGroup]="rateForm" (ngSubmit)="saveRates()" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  24K Gold (999) / 10g (₹)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="gold24kPer10g"
                  placeholder="e.g. 125500"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  24K Gold (995) / 10g (₹)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="gold24k995Per10g"
                  placeholder="e.g. 124900"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  22K Gold (916 BIS) / 10g (₹)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="gold22kPer10g"
                  placeholder="e.g. 115000"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  18K Gold (750) / 10g (₹)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="gold18kPer10g"
                  placeholder="e.g. 94000"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  Silver (999) / 1 kg (₹)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="silverPer1kg"
                  placeholder="e.g. 150000"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  Silver (999) / 10g (₹, optional)
                </span>
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="silverPer10g"
                  placeholder="Auto from 1 kg"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] tabular-nums focus:outline-none focus:border-[#135347]"
                />
              </label>

              <label class="block">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                  Date / Label
                </span>
                <input
                  type="text"
                  maxlength="60"
                  formControlName="updatedLabel"
                  placeholder="e.g. 31 Dec 2026"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm text-[#0F2420] focus:outline-none focus:border-[#135347]"
                />
              </label>
            </div>

            <label class="block">
              <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#0F2420]/70 mb-1">
                Showroom Note
              </span>
              <input
                type="text"
                maxlength="200"
                formControlName="note"
                placeholder="e.g. Rates exclude 3% GST and making charges."
                class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-2.5 text-sm focus:outline-none focus:border-[#135347]"
              />
            </label>

            @if (saveMessage()) {
              <p class="text-xs font-medium text-[#135347]">{{ saveMessage() }}</p>
            }
            @if (saveError()) {
              <p class="text-xs text-red-700">{{ saveError() }}</p>
            }

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#0F2420]/10">
              <a
                routerLink="/"
                class="inline-flex items-center gap-1.5 text-xs font-medium text-[#135347] hover:underline"
              >
                <mat-icon class="!text-[15px]">visibility</mat-icon>
                <span>Edit Directly on Homepage</span>
              </a>
              <button
                type="submit"
                [disabled]="saving()"
                class="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <mat-icon class="!text-[16px]">save</mat-icon>
                <span>{{ saving() ? 'Saving...' : 'Save & Publish Live' }}</span>
              </button>
            </div>
          </form>
        </div>
      }
    </section>
  `,
})
export class OwnerRatesPage implements OnInit {
  readonly metalRates = inject(MetalRates);
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(SeoService);

  readonly signingIn = signal(false);
  readonly resetting = signal(false);
  readonly saving = signal(false);
  readonly showPassword = signal(false);
  readonly authError = signal('');
  readonly authNotice = signal('');
  readonly saveMessage = signal('');
  readonly saveError = signal('');

  private formInitialized = false;

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  readonly rateForm = this.fb.group({
    gold24kPer10g: [''],
    gold24k995Per10g: [''],
    gold22kPer10g: [''],
    gold18kPer10g: [''],
    silverPer1kg: [''],
    silverPer10g: [''],
    updatedLabel: [''],
    note: [''],
  });

  constructor() {
    effect(() => {
      const current = this.metalRates.rates();
      const authorized = this.metalRates.isAuthorizedOwner();
      if (authorized && !this.formInitialized) {
        this.formInitialized = true;
        this.populateForm(
          current.gold24kPer10g,
          current.gold24k995Per10g ?? null,
          current.gold22kPer10g,
          current.gold18kPer10g,
          current.silverPer1kg,
          current.silverPer10g,
          current.updatedAt,
          current.note,
        );
      }
    });
  }

  ngOnInit(): void {
    this.seo.updatePageMeta('Owner Rates', 'Authorized owner daily rate manager.');
  }

  async signIn(): Promise<void> {
    this.authError.set('');
    this.authNotice.set('');
    const {email, password} = this.loginForm.getRawValue();
    if (!email?.trim() || !password) {
      this.authError.set('Please enter both your email and password.');
      return;
    }

    this.signingIn.set(true);
    try {
      await this.metalRates.signInWithEmail(email, password);
      this.loginForm.patchValue({password: ''});
    } catch (error) {
      this.authError.set(this.mapAuthError(error));
    } finally {
      this.signingIn.set(false);
    }
  }

  async resetPassword(): Promise<void> {
    this.authError.set('');
    this.authNotice.set('');
    const email = (this.loginForm.getRawValue().email || '').trim();
    if (!email) {
      this.authError.set('Enter your owner email above first, then click Forgot password.');
      return;
    }
    this.resetting.set(true);
    try {
      await this.metalRates.sendOwnerPasswordReset(email);
      this.authNotice.set('If that account exists, a password reset email has been sent.');
    } catch (error) {
      this.authError.set(this.mapAuthError(error));
    } finally {
      this.resetting.set(false);
    }
  }

  async signOut(): Promise<void> {
    this.authError.set('');
    this.authNotice.set('');
    this.saveMessage.set('');
    this.saveError.set('');
    this.formInitialized = false;
    await this.metalRates.signOutOwner();
  }

  async saveRates(): Promise<void> {
    this.saveMessage.set('');
    this.saveError.set('');

    const raw = this.rateForm.getRawValue();
    const g24 = this.parseRateField(raw.gold24kPer10g);
    const g24_995 = this.parseRateField(raw.gold24k995Per10g);
    const g22 = this.parseRateField(raw.gold22kPer10g);
    const g18 = this.parseRateField(raw.gold18kPer10g);
    const s1kg = this.parseRateField(raw.silverPer1kg);
    const s10g = this.parseRateField(raw.silverPer10g);

    if (!g24.valid || !g24_995.valid || !g22.valid || !g18.valid || !s1kg.valid || !s10g.valid) {
      this.saveError.set('Please enter valid numbers between ₹1 and ₹1,00,00,000 (leave blank for On Request).');
      return;
    }

    this.saving.set(true);
    try {
      const saved = await this.metalRates.saveRates({
        gold24kPer10g: g24.value,
        gold24k995Per10g: g24_995.value,
        gold22kPer10g: g22.value,
        gold18kPer10g: g18.value,
        silverPer1kg: s1kg.value,
        silverPer10g: s10g.value,
        updatedLabel: (raw.updatedLabel || '').trim(),
        note: (raw.note || '').trim(),
      });
      this.populateForm(
        saved.gold24kPer10g,
        saved.gold24k995Per10g ?? null,
        saved.gold22kPer10g,
        saved.gold18kPer10g,
        saved.silverPer1kg,
        saved.silverPer10g,
        saved.updatedAt,
        saved.note,
      );
      this.saveMessage.set('Saved! Your updated rates are now live for all website visitors.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('Quota exceeded')) {
        this.saveError.set('Daily database quota reached. Please try again tomorrow.');
      } else {
        this.saveError.set('Could not save rates. Make sure you are signed in with the authorized owner account.');
      }
    } finally {
      this.saving.set(false);
    }
  }

  private mapAuthError(error: unknown): string {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as {code: unknown}).code)
        : '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Incorrect email or password. Please check and try again.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not enabled yet in Firebase Console.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a few minutes and try again.';
      default:
        return 'Sign-in failed. Please try again.';
    }
  }

  private populateForm(
    gold24k: number | null,
    gold24k995: number | null,
    gold22k: number | null,
    gold18k: number | null,
    silver1kg: number | null,
    silver10g: number | null,
    updatedAt?: string,
    note?: string,
  ): void {
    this.rateForm.patchValue({
      gold24kPer10g: gold24k !== null ? String(gold24k) : '',
      gold24k995Per10g: gold24k995 !== null ? String(gold24k995) : '',
      gold22kPer10g: gold22k !== null ? String(gold22k) : '',
      gold18kPer10g: gold18k !== null ? String(gold18k) : '',
      silverPer1kg: silver1kg !== null ? String(silver1kg) : '',
      silverPer10g: silver10g !== null ? String(silver10g) : '',
      updatedLabel: updatedAt || '',
      note: note || '',
    });
  }

  private parseRateField(value: unknown): {valid: true; value: number | null} | {valid: false} {
    if (value === null || value === undefined) {
      return {valid: true, value: null};
    }
    const cleaned = String(value).replace(/[₹,\s]/g, '');
    if (cleaned === '') {
      return {valid: true, value: null};
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) {
      return {valid: false};
    }
    return {valid: true, value: Math.round(num)};
  }
}

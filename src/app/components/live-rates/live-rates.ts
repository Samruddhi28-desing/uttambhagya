import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {debounceTime} from 'rxjs';
import {MetalRates} from '../../services/metal-rates';
import {StoreService} from '../../services/store';

type AutoSaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

const DEFAULT_NOTE = 'Please confirm today’s exact billing rate at our Manchar showroom.';
const MAX_RATE = 10_000_000;

@Component({
  selector: 'app-live-rates',
  imports: [MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Today's gold and silver rates"
      class="bg-white border-b border-[#0F2420]/10"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <!-- Header row -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#0F2420]/10">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#135347]">
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px] leading-none text-[#BA9449]">diamond</mat-icon>
              Today’s Gold & Silver Rates
            </span>
            @if (metalRates.displayUpdatedLabel()) {
              <span class="text-xs text-[#0F2420]/55 tabular-nums">
                Updated {{ metalRates.displayUpdatedLabel() }}
              </span>
            }
            @if (metalRates.isAuthorizedOwner()) {
              @if (saveState() === 'saving') {
                <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#BA9449]">
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px] leading-none">sync</mat-icon>
                  Saving...
                </span>
              } @else if (saveState() === 'saved') {
                <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#135347]">
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px] leading-none">check_circle</mat-icon>
                  Saved live
                </span>
              } @else if (saveState() === 'error') {
                <span class="inline-flex items-center gap-1 text-[11px] font-medium text-red-700">
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px] leading-none">error_outline</mat-icon>
                  {{ saveError() }}
                </span>
              } @else if (saveState() === 'dirty') {
                <span class="text-[11px] text-[#0F2420]/55">Unsaved changes...</span>
              }
            }
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            @if (metalRates.isAuthorizedOwner() && saveState() === 'saved') {
              <button
                type="button"
                (click)="signOut()"
                title="Lock rate editing on this device"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F2420]/75 border border-[#0F2420]/20 hover:border-[#0F2420]/45 hover:text-[#0F2420] transition-colors cursor-pointer"
              >
                <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none">lock</mat-icon>
                <span>Lock Editing</span>
              </button>
            }

            <a
              [href]="confirmRateWhatsappUrl()"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors whitespace-nowrap"
            >
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px] leading-none">chat</mat-icon>
              <span>Confirm Showroom Rate</span>
            </a>
          </div>
        </div>

        <!-- Rates Grid: clean read-only for customers; inline auto-save inputs for unlocked owner -->
        @if (metalRates.isAuthorizedOwner()) {
          <form [formGroup]="rateForm" (ngSubmit)="saveNow()" class="mt-6 space-y-4">
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <!-- 24K Gold 999 -->
              <label class="block border border-[#BA9449]/45 bg-[#F4F6F3] p-4 sm:p-5 focus-within:border-[#135347] transition-colors">
                <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/65">
                  Gold 24K · 999
                </span>
                <div class="mt-2 flex items-center gap-1 border-b border-[#0F2420]/20 focus-within:border-[#135347] pb-1">
                  <span class="font-editorial text-xl sm:text-2xl font-semibold text-[#0F2420]/70">₹</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    formControlName="gold24kPer10g"
                    (blur)="saveNow()"
                    placeholder="On Request"
                    class="w-full bg-transparent font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums focus:outline-none placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-[#0F2420]/40"
                  />
                </div>
                <span class="mt-1.5 block text-xs text-[#0F2420]/60">per 10 grams</span>
              </label>

              <!-- 24K Gold 995 -->
              <label class="block border border-[#BA9449]/45 bg-[#F4F6F3] p-4 sm:p-5 focus-within:border-[#135347] transition-colors">
                <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/65">
                  Gold 24K · 995
                </span>
                <div class="mt-2 flex items-center gap-1 border-b border-[#0F2420]/20 focus-within:border-[#135347] pb-1">
                  <span class="font-editorial text-xl sm:text-2xl font-semibold text-[#0F2420]/70">₹</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    formControlName="gold24k995Per10g"
                    (blur)="saveNow()"
                    placeholder="On Request"
                    class="w-full bg-transparent font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums focus:outline-none placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-[#0F2420]/40"
                  />
                </div>
                <span class="mt-1.5 block text-xs text-[#0F2420]/60">per 10 grams</span>
              </label>

              <!-- 22K Gold (Signature purity) -->
              <label class="block border border-[#BA9449] bg-[#0F2420] text-[#F4F6F3] p-4 sm:p-5 focus-within:border-[#DBC187] transition-colors">
                <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DBC187]">
                  Gold 22K · 916 BIS
                </span>
                <div class="mt-2 flex items-center gap-1 border-b border-white/25 focus-within:border-[#DBC187] pb-1">
                  <span class="font-editorial text-xl sm:text-2xl font-semibold text-[#DBC187]">₹</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    formControlName="gold22kPer10g"
                    (blur)="saveNow()"
                    placeholder="On Request"
                    class="w-full bg-transparent font-editorial text-2xl sm:text-3xl font-semibold text-white tabular-nums focus:outline-none placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-white/45"
                  />
                </div>
                <span class="mt-1.5 block text-xs text-[#F4F6F3]/70">per 10 grams</span>
              </label>

              <!-- 18K Gold -->
              <label class="block border border-[#BA9449]/45 bg-[#F4F6F3] p-4 sm:p-5 focus-within:border-[#135347] transition-colors">
                <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/65">
                  Gold 18K · 750
                </span>
                <div class="mt-2 flex items-center gap-1 border-b border-[#0F2420]/20 focus-within:border-[#135347] pb-1">
                  <span class="font-editorial text-xl sm:text-2xl font-semibold text-[#0F2420]/70">₹</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    formControlName="gold18kPer10g"
                    (blur)="saveNow()"
                    placeholder="On Request"
                    class="w-full bg-transparent font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums focus:outline-none placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-[#0F2420]/40"
                  />
                </div>
                <span class="mt-1.5 block text-xs text-[#0F2420]/60">per 10 grams</span>
              </label>

              <!-- Silver -->
              <label class="block border border-[#BA9449]/45 bg-[#F4F6F3] p-4 sm:p-5 focus-within:border-[#135347] transition-colors">
                <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#135347]">
                  Silver · 999
                </span>
                <div class="mt-2 flex items-center gap-1 border-b border-[#0F2420]/20 focus-within:border-[#135347] pb-1">
                  <span class="font-editorial text-xl sm:text-2xl font-semibold text-[#0F2420]/70">₹</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    formControlName="silverPer1kg"
                    (blur)="saveNow()"
                    placeholder="On Request"
                    class="w-full bg-transparent font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums focus:outline-none placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-[#0F2420]/40"
                  />
                </div>
                <span class="mt-1.5 block text-xs text-[#0F2420]/60 tabular-nums">
                  @if (derivedSilver10g() !== null) {
                    per 1 kg ({{ metalRates.formatInr(derivedSilver10g()) }} / 10g)
                  } @else {
                    per 1 kg
                  }
                </span>
              </label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <label class="block">
                <span class="block text-[10px] font-semibold uppercase tracking-wider text-[#0F2420]/55 mb-1">
                  Date / Label
                </span>
                <input
                  type="text"
                  maxlength="60"
                  formControlName="updatedLabel"
                  (blur)="saveNow()"
                  placeholder="e.g. 31 Dec 2026"
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-1.5 text-xs text-[#0F2420] focus:outline-none focus:border-[#135347]"
                />
              </label>
              <label class="block sm:col-span-2">
                <span class="block text-[10px] font-semibold uppercase tracking-wider text-[#0F2420]/55 mb-1">
                  Showroom Note (auto-saves when you finish typing)
                </span>
                <input
                  type="text"
                  maxlength="200"
                  formControlName="note"
                  (blur)="saveNow()"
                  placeholder="e.g. Rates exclude 3% GST and making charges."
                  class="w-full border border-[#0F2420]/15 bg-[#F4F6F3] px-3 py-1.5 text-xs text-[#0F2420] focus:outline-none focus:border-[#135347]"
                />
              </label>
            </div>

            @if (saveState() === 'dirty' || saveState() === 'error') {
              <div class="flex justify-end pt-1">
                <button
                  type="submit"
                  class="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors cursor-pointer"
                >
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px] leading-none">save</mat-icon>
                  <span>Save Now</span>
                </button>
              </div>
            }
          </form>
        } @else {
          <div class="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <!-- 24K Gold 999 -->
            <div class="border border-[#0F2420]/10 bg-[#F4F6F3] p-4 sm:p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/60">
                Gold 24K · 999
              </p>
              <p class="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums">
                {{ metalRates.formatInr(metalRates.rates().gold24kPer10g) }}
              </p>
              <p class="mt-1 text-xs text-[#0F2420]/60">per 10 grams</p>
            </div>

            <!-- 24K Gold 995 -->
            <div class="border border-[#0F2420]/10 bg-[#F4F6F3] p-4 sm:p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/60">
                Gold 24K · 995
              </p>
              <p class="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums">
                {{ metalRates.formatInr(metalRates.rates().gold24k995Per10g) }}
              </p>
              <p class="mt-1 text-xs text-[#0F2420]/60">per 10 grams</p>
            </div>

            <!-- 22K Gold (Signature purity) -->
            <div class="border border-[#BA9449]/60 bg-[#0F2420] text-[#F4F6F3] p-4 sm:p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DBC187]">
                Gold 22K · 916 BIS
              </p>
              <p class="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {{ metalRates.formatInr(metalRates.rates().gold22kPer10g) }}
              </p>
              <p class="mt-1 text-xs text-[#F4F6F3]/70">per 10 grams</p>
            </div>

            <!-- 18K Gold -->
            <div class="border border-[#0F2420]/10 bg-[#F4F6F3] p-4 sm:p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2420]/60">
                Gold 18K · 750
              </p>
              <p class="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums">
                {{ metalRates.formatInr(metalRates.rates().gold18kPer10g) }}
              </p>
              <p class="mt-1 text-xs text-[#0F2420]/60">per 10 grams</p>
            </div>

            <!-- Silver -->
            <div class="border border-[#0F2420]/10 bg-[#F4F6F3] p-4 sm:p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#135347]">
                Silver · 999
              </p>
              <p class="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F2420] tabular-nums">
                {{ metalRates.formatInr(metalRates.rates().silverPer1kg) }}
              </p>
              <p class="mt-1 text-xs text-[#0F2420]/60 tabular-nums">
                @if (metalRates.rates().silverPer10g !== null) {
                  per 1 kg ({{ metalRates.formatInr(metalRates.rates().silverPer10g) }} / 10g)
                } @else {
                  per 1 kg
                }
              </p>
            </div>
          </div>

          <p class="mt-4 text-[11px] leading-relaxed text-[#0F2420]/55">
            {{ metalRates.rates().note || 'Please confirm today’s exact billing rate at Uttambhagya Jewellers LLP, Manchar.' }}
          </p>
        }
      </div>
    </section>
  `,
})
export class LiveRates {
  readonly metalRates = inject(MetalRates);
  private readonly store = inject(StoreService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly saveState = signal<AutoSaveState>('idle');
  readonly saveError = signal('');
  readonly liveSilver1kg = signal<number | null>(null);

  private isPersisting = false;
  private pendingSave = false;
  private hasLocalEdits = false;
  private lastSavedSignature = '';

  readonly rateForm = this.fb.group({
    gold24kPer10g: [''],
    gold24k995Per10g: [''],
    gold22kPer10g: [''],
    gold18kPer10g: [''],
    silverPer1kg: [''],
    updatedLabel: [''],
    note: [''],
  });

  readonly derivedSilver10g = computed(() => {
    const typed = this.liveSilver1kg();
    if (typed !== null) {
      return Math.round(typed / 100);
    }
    const saved = this.metalRates.rates().silverPer1kg;
    return saved !== null ? Math.round(saved / 100) : this.metalRates.rates().silverPer10g;
  });

  readonly confirmRateWhatsappUrl = computed(() =>
    this.store.buildWhatsAppUrl(
      'Namaste Uttambhagya Jewellers LLP, please share today’s exact 24K, 22K (916 BIS) gold and silver showroom rates in Manchar.',
    ),
  );

  constructor() {
    effect(() => {
      const authorized = this.metalRates.isAuthorizedOwner();
      const current = this.metalRates.rates();
      if (!authorized || this.isPersisting || this.hasLocalEdits) {
        return;
      }

      const normalizedNote = (current.note || '').trim().slice(0, 200) || DEFAULT_NOTE;
      const g24_995 = current.gold24k995Per10g ?? null;
      const sig = this.buildSignature(
        current.gold24kPer10g,
        g24_995,
        current.gold22kPer10g,
        current.gold18kPer10g,
        current.silverPer1kg,
        (current.updatedAt || '').trim(),
        normalizedNote,
      );
      if (sig === this.lastSavedSignature) {
        return;
      }
      this.lastSavedSignature = sig;
      this.liveSilver1kg.set(current.silverPer1kg);
      this.rateForm.patchValue(
        {
          gold24kPer10g: current.gold24kPer10g !== null ? String(current.gold24kPer10g) : '',
          gold24k995Per10g: g24_995 !== null ? String(g24_995) : '',
          gold22kPer10g: current.gold22kPer10g !== null ? String(current.gold22kPer10g) : '',
          gold18kPer10g: current.gold18kPer10g !== null ? String(current.gold18kPer10g) : '',
          silverPer1kg: current.silverPer1kg !== null ? String(current.silverPer1kg) : '',
          updatedLabel: current.updatedAt || '',
          note: current.note || '',
        },
        {emitEvent: false},
      );
    });

    this.rateForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      if (!this.metalRates.isAuthorizedOwner()) {
        return;
      }
      this.hasLocalEdits = true;
      const parsedSilver = this.parseRateField(val.silverPer1kg);
      this.liveSilver1kg.set(parsedSilver.valid ? parsedSilver.value : null);
      if (this.saveState() !== 'saving') {
        this.saveState.set('dirty');
      }
    });

    this.rateForm.valueChanges
      .pipe(debounceTime(600), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (!this.metalRates.isAuthorizedOwner()) {
          return;
        }
        void this.saveNow();
      });
  }

  async saveNow(): Promise<void> {
    if (!this.metalRates.isAuthorizedOwner()) {
      return;
    }

    if (this.isPersisting) {
      this.pendingSave = true;
      return;
    }

    const raw = this.rateForm.getRawValue();
    const g24 = this.parseRateField(raw.gold24kPer10g);
    const g24_995 = this.parseRateField(raw.gold24k995Per10g);
    const g22 = this.parseRateField(raw.gold22kPer10g);
    const g18 = this.parseRateField(raw.gold18kPer10g);
    const s1kg = this.parseRateField(raw.silverPer1kg);

    if (!g24.valid || !g24_995.valid || !g22.valid || !g18.valid || !s1kg.valid) {
      this.saveState.set('error');
      this.saveError.set('Enter valid rates between ₹1 and ₹1,00,00,000');
      return;
    }

    const gold24kPer10g = g24.value;
    const gold24k995Per10g = g24_995.value;
    const gold22kPer10g = g22.value;
    const gold18kPer10g = g18.value;
    const silverPer1kg = s1kg.value;
    const silverPer10g = silverPer1kg !== null ? Math.round(silverPer1kg / 100) : null;
    const rawLabel = (raw.updatedLabel || '').trim().slice(0, 60);
    const updatedLabel = rawLabel || this.todayIstLabel();
    const note = (raw.note || '').trim().slice(0, 200) || DEFAULT_NOTE;

    const sig = this.buildSignature(
      gold24kPer10g,
      gold24k995Per10g,
      gold22kPer10g,
      gold18kPer10g,
      silverPer1kg,
      updatedLabel,
      note,
    );
    if (sig === this.lastSavedSignature) {
      this.hasLocalEdits = false;
      if (this.saveState() === 'dirty') {
        this.saveState.set('idle');
      }
      return;
    }

    this.isPersisting = true;
    this.pendingSave = false;
    this.saveState.set('saving');
    this.saveError.set('');

    try {
      await this.metalRates.saveRates({
        gold24kPer10g,
        gold24k995Per10g,
        gold22kPer10g,
        gold18kPer10g,
        silverPer1kg,
        silverPer10g,
        updatedLabel,
        note,
      });
      this.lastSavedSignature = sig;
      this.rateForm.patchValue(
        {
          gold24kPer10g: gold24kPer10g !== null ? String(gold24kPer10g) : '',
          gold24k995Per10g: gold24k995Per10g !== null ? String(gold24k995Per10g) : '',
          gold22kPer10g: gold22kPer10g !== null ? String(gold22kPer10g) : '',
          gold18kPer10g: gold18kPer10g !== null ? String(gold18kPer10g) : '',
          silverPer1kg: silverPer1kg !== null ? String(silverPer1kg) : '',
          updatedLabel,
        },
        {emitEvent: false},
      );
      this.hasLocalEdits = false;
      this.saveState.set('saved');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.saveState.set('error');
      if (msg.includes('Quota exceeded')) {
        this.saveError.set('Daily database limit reached');
      } else if (msg.includes('Missing or insufficient permissions') || msg.includes('PERMISSION_DENIED')) {
        this.saveError.set('Permission denied — check owner login');
      } else {
        this.saveError.set('Could not save — please tap Save Now');
      }
    } finally {
      this.isPersisting = false;
      if (this.pendingSave) {
        this.pendingSave = false;
        void this.saveNow();
      }
    }
  }

  async signOut(): Promise<void> {
    if (this.hasLocalEdits) {
      await this.saveNow();
    }
    this.hasLocalEdits = false;
    this.pendingSave = false;
    this.lastSavedSignature = '';
    this.liveSilver1kg.set(null);
    this.saveState.set('idle');
    this.saveError.set('');
    await this.metalRates.signOutOwner();
  }

  private buildSignature(
    g24: number | null,
    g24_995: number | null,
    g22: number | null,
    g18: number | null,
    s1kg: number | null,
    label: string,
    note: string,
  ): string {
    return `${g24 ?? ''}|${g24_995 ?? ''}|${g22 ?? ''}|${g18 ?? ''}|${s1kg ?? ''}|${label}|${note}`;
  }

  private todayIstLabel(): string {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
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
    if (!Number.isFinite(num) || num <= 0 || num > MAX_RATE) {
      return {valid: false};
    }
    return {valid: true, value: Math.round(num)};
  }
}

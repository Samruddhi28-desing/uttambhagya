import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  makeStateKey,
  PLATFORM_ID,
  REQUEST_CONTEXT,
  signal,
  TransferState,
} from '@angular/core';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {doc, getDoc, onSnapshot, serverTimestamp, setDoc} from 'firebase/firestore';
import {firstValueFrom} from 'rxjs';
import {getFirebaseClients, handleFirestoreError, OperationType} from '../firebase';
import {MetalRatesResponse} from '../models/store.models';

const METAL_RATES_STATE_KEY = makeStateKey<MetalRatesResponse | null>('ubj-metal-rates');
const RATES_DOC_PATH = 'settings/metalRates';
const OWNER_EMAIL = 'yashsamdadia5@yahoo.com';
const MAX_METAL_RATE = 10_000_000;
const MAX_LABEL_LEN = 60;
const MAX_NOTE_LEN = 200;

interface SsrRatesContext {
  metalRates?: MetalRatesResponse;
}

const IN_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const EMPTY_RATES: MetalRatesResponse = {
  available: false,
  gold24kPer10g: null,
  gold24k995Per10g: null,
  gold22kPer10g: null,
  gold18kPer10g: null,
  silverPer1kg: null,
  silverPer10g: null,
  updatedAt: '',
  note: 'Please confirm today’s exact billing rate at our Manchar showroom.',
  source: 'manual',
};

@Injectable({providedIn: 'root'})
export class MetalRates {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transferState = inject(TransferState);
  private readonly destroyRef = inject(DestroyRef);
  private readonly requestContext = inject(REQUEST_CONTEXT, {optional: true}) as SsrRatesContext | null;
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly rates = signal<MetalRatesResponse>(EMPTY_RATES);
  readonly currentUser = signal<User | null>(null);
  readonly authReady = signal<boolean>(false);
  readonly isAdminAllowlisted = signal<boolean>(false);

  readonly isAuthorizedOwner = computed(() => {
    const user = this.currentUser();
    if (!user) {
      return false;
    }
    const isPasswordOwner =
      user.email?.toLowerCase() === OWNER_EMAIL &&
      user.providerData.some((p) => p.providerId === 'password');
    return isPasswordOwner || this.isAdminAllowlisted();
  });

  readonly displayUpdatedLabel = computed(() => {
    const raw = (this.rates().updatedAt || '').trim();
    if (!raw) {
      return '';
    }
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
      const dt = new Date(raw);
      if (!Number.isNaN(dt.getTime())) {
        return new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(dt);
      }
    }
    return raw;
  });

  constructor() {
    this.hydrateFromContext();

    if (this.isBrowser) {
      void this.loadFallbackFromServer();
      this.initFirebaseSync();
    }
  }

  formatInr(value: number | null | undefined): string {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      return 'On Request';
    }
    return `₹${IN_FORMATTER.format(value)}`;
  }

  async signInWithEmail(email: string, password: string): Promise<User | null> {
    const clients = getFirebaseClients();
    if (!clients) {
      return null;
    }
    const credential = await signInWithEmailAndPassword(
      clients.auth,
      email.trim().toLowerCase(),
      password,
    );
    this.currentUser.set(credential.user);
    await this.refreshAdminAllowlist(credential.user);
    return credential.user;
  }

  async sendOwnerPasswordReset(email: string): Promise<void> {
    const clients = getFirebaseClients();
    if (!clients) {
      return;
    }
    await sendPasswordResetEmail(clients.auth, email.trim().toLowerCase());
  }

  async signOutOwner(): Promise<void> {
    const clients = getFirebaseClients();
    if (!clients) {
      return;
    }
    await signOut(clients.auth);
    this.isAdminAllowlisted.set(false);
  }

  async saveRates(input: {
    gold24kPer10g: number | null;
    gold24k995Per10g: number | null;
    gold22kPer10g: number | null;
    gold18kPer10g: number | null;
    silverPer1kg: number | null;
    silverPer10g: number | null;
    updatedLabel: string;
    note: string;
  }): Promise<MetalRatesResponse> {
    const clients = getFirebaseClients();
    const user = clients?.auth.currentUser;
    if (!clients || !user) {
      throw new Error('Owner sign-in is required to update rates.');
    }

    const gold24kPer10g = this.validateRate(input.gold24kPer10g);
    const gold24k995Per10g = this.validateRate(input.gold24k995Per10g);
    const gold22kPer10g = this.validateRate(input.gold22kPer10g);
    const gold18kPer10g = this.validateRate(input.gold18kPer10g);
    const silverPer1kg = this.validateRate(input.silverPer1kg);
    const silverPer10g =
      this.validateRate(input.silverPer10g) ??
      (silverPer1kg !== null ? Math.round(silverPer1kg / 100) : null);

    const updatedLabel = (input.updatedLabel || '').trim().slice(0, MAX_LABEL_LEN);
    const note =
      (input.note || '').trim().slice(0, MAX_NOTE_LEN) ||
      'Please confirm today’s exact billing rate at our Manchar showroom.';

    const payload = {
      gold24kPer10g,
      gold24k995Per10g,
      gold22kPer10g,
      gold18kPer10g,
      silverPer1kg,
      silverPer10g,
      updatedLabel,
      note,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(clients.db, 'settings', 'metalRates'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, RATES_DOC_PATH);
    }

    const next: MetalRatesResponse = {
      available: Boolean(
        gold24kPer10g !== null ||
          gold24k995Per10g !== null ||
          gold22kPer10g !== null ||
          gold18kPer10g !== null ||
          silverPer1kg !== null ||
          silverPer10g !== null,
      ),
      gold24kPer10g,
      gold24k995Per10g,
      gold22kPer10g,
      gold18kPer10g,
      silverPer1kg,
      silverPer10g,
      updatedAt: updatedLabel,
      note,
      source: 'manual',
    };

    this.rates.set(next);
    return next;
  }

  private initFirebaseSync(): void {
    const clients = getFirebaseClients();
    if (!clients) {
      this.authReady.set(true);
      return;
    }

    const unsubAuth = onAuthStateChanged(clients.auth, (user) => {
      this.currentUser.set(user);
      this.authReady.set(true);
      if (user) {
        void this.refreshAdminAllowlist(user);
      } else {
        this.isAdminAllowlisted.set(false);
      }
    });

    const ratesRef = doc(clients.db, 'settings', 'metalRates');
    const unsubRates = onSnapshot(
      ratesRef,
      (snap) => {
        if (!snap.exists()) {
          return;
        }
        const data = snap.data() as Record<string, unknown>;
        const gold24kPer10g = this.validateRate(data['gold24kPer10g']);
        const gold24k995Per10g = this.validateRate(data['gold24k995Per10g']);
        const gold22kPer10g = this.validateRate(data['gold22kPer10g']);
        const gold18kPer10g = this.validateRate(data['gold18kPer10g']);
        const silverPer1kg = this.validateRate(data['silverPer1kg']);
        const silverPer10g =
          this.validateRate(data['silverPer10g']) ??
          (silverPer1kg !== null ? Math.round(silverPer1kg / 100) : null);
        const updatedLabel =
          typeof data['updatedLabel'] === 'string' ? data['updatedLabel'].trim() : '';
        const note = typeof data['note'] === 'string' ? data['note'].trim() : '';

        this.rates.set({
          available: Boolean(
            gold24kPer10g !== null ||
              gold24k995Per10g !== null ||
              gold22kPer10g !== null ||
              gold18kPer10g !== null ||
              silverPer1kg !== null ||
              silverPer10g !== null,
          ),
          gold24kPer10g,
          gold24k995Per10g,
          gold22kPer10g,
          gold18kPer10g,
          silverPer1kg,
          silverPer10g,
          updatedAt: updatedLabel,
          note: note || EMPTY_RATES.note,
          source: 'manual',
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, RATES_DOC_PATH);
      },
    );

    this.destroyRef.onDestroy(() => {
      unsubAuth();
      unsubRates();
    });
  }

  private async refreshAdminAllowlist(user: User): Promise<void> {
    if (
      user.email?.toLowerCase() === OWNER_EMAIL &&
      user.providerData.some((p) => p.providerId === 'password')
    ) {
      this.isAdminAllowlisted.set(true);
      return;
    }
    const clients = getFirebaseClients();
    if (!clients) {
      return;
    }
    try {
      const snap = await getDoc(doc(clients.db, 'admins', user.uid));
      this.isAdminAllowlisted.set(snap.exists());
    } catch {
      this.isAdminAllowlisted.set(false);
    }
  }

  private async loadFallbackFromServer(): Promise<void> {
    try {
      const data = await firstValueFrom(this.http.get<MetalRatesResponse>('/api/metal-rates'));
      if (data && data.available && !this.rates().available) {
        this.rates.set(data);
      }
    } catch {
      // Firestore listener handles live rates.
    }
  }

  private validateRate(val: unknown): number | null {
    if (val === null || val === undefined || String(val).trim() === '') {
      return null;
    }
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0 || num > MAX_METAL_RATE) {
      return null;
    }
    return Math.round(num);
  }

  private hydrateFromContext(): void {
    const fromServer = this.requestContext?.metalRates;
    if (fromServer) {
      this.rates.set(fromServer);
      this.transferState.set(METAL_RATES_STATE_KEY, fromServer);
      return;
    }

    if (this.transferState.hasKey(METAL_RATES_STATE_KEY)) {
      const transferred = this.transferState.get(METAL_RATES_STATE_KEY, null);
      this.transferState.remove(METAL_RATES_STATE_KEY);
      if (transferred) {
        this.rates.set(transferred);
        return;
      }
    }

    if (this.isBrowser) {
      try {
        const stateEl = this.document.getElementById('ng-state');
        if (stateEl?.textContent) {
          const parsed = JSON.parse(stateEl.textContent) as Record<string, unknown>;
          const raw = parsed['ubj-metal-rates'] as MetalRatesResponse | undefined;
          if (raw && typeof raw === 'object' && 'available' in raw) {
            this.rates.set(raw);
          }
        }
      } catch {
        // Ignore malformed transfer state payload.
      }
    }
  }
}

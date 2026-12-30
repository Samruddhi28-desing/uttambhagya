import {isPlatformBrowser} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {GoogleReview, GoogleReviewsResponse} from '../models/store.models';

const CALLBACK_NAME = '__ubjGoogleMapsReady';
const LOAD_TIMEOUT_MS = 12000;

@Injectable({providedIn: 'root'})
export class MapsLoaderService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly ready = signal<boolean>(false);
  readonly error = signal<boolean>(false);
  readonly quotaExceeded = signal<boolean>(false);

  private loadPromise: Promise<boolean> | null = null;

  constructor() {
    if (this.isBrowser) {
      window.addEventListener('gmp-quota-exceeded', () => {
        this.quotaExceeded.set(true);
      });
    }
  }

  async ensureLoaded(): Promise<boolean> {
    if (!this.isBrowser) return false;
    if (this.ready() && this.hasImportLibrary()) return true;
    if (this.error()) return false;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = this.loadScript();
    return this.loadPromise;
  }

  private hasImportLibrary(): boolean {
    return (
      typeof google !== 'undefined' &&
      typeof google?.maps?.importLibrary === 'function'
    );
  }

  private waitForApiReady(): Promise<void> {
    if (this.hasImportLibrary()) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      const start = Date.now();
      const poll = () => {
        if (this.hasImportLibrary()) {
          resolve();
          return;
        }
        if (Date.now() - start >= LOAD_TIMEOUT_MS) {
          reject(new Error('Timed out waiting for Google Maps API initialization'));
          return;
        }
        window.setTimeout(poll, 50);
      };
      poll();
    });
  }

  private async loadScript(): Promise<boolean> {
    try {
      const cfg = await firstValueFrom(
        this.http.get<{googleMapsApiKey: string}>('/api/config/public'),
      );
      const apiKey = cfg.googleMapsApiKey?.trim();
      if (!apiKey) {
        this.error.set(true);
        return false;
      }

      if (!this.hasImportLibrary()) {
        await new Promise<void>((resolve, reject) => {
          const win = window as unknown as Record<string, unknown>;
          const existing = document.querySelector<HTMLScriptElement>(
            'script[data-gmp-loader="true"]',
          );

          if (existing) {
            this.waitForApiReady().then(resolve, reject);
            return;
          }

          let settled = false;
          const finish = (err?: Error) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            delete win[CALLBACK_NAME];
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          };

          const timer = window.setTimeout(() => {
            finish(new Error('Google Maps script load timed out'));
          }, LOAD_TIMEOUT_MS);

          win[CALLBACK_NAME] = () => {
            finish();
          };

          const script = document.createElement('script');
          script.dataset['gmpLoader'] = 'true';
          script.async = true;
          script.defer = true;
          const params = new URLSearchParams({
            key: apiKey,
            v: 'weekly',
            libraries: 'maps,marker',
            loading: 'async',
            callback: CALLBACK_NAME,
          });
          script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
          script.onerror = () => {
            finish(new Error('Google Maps script failed to load'));
          };
          script.onload = () => {
            // If callback isn't invoked promptly (e.g. cached/intercepted script), check API readiness.
            this.waitForApiReady().then(
              () => finish(),
              () => {
                /* Wait for explicit callback or timeout */
              },
            );
          };
          document.head.appendChild(script);
        });
      }

      if (!this.hasImportLibrary()) {
        await this.waitForApiReady();
      }

      if (!this.hasImportLibrary()) {
        this.error.set(true);
        return false;
      }

      await Promise.all([
        google.maps.importLibrary('maps'),
        google.maps.importLibrary('marker'),
      ]);

      this.ready.set(true);
      return true;
    } catch {
      this.error.set(true);
      return false;
    }
  }

  async fetchLivePlaceReviews(defaultMapUrl: string): Promise<GoogleReviewsResponse | null> {
    if (!this.isBrowser) return null;
    try {
      const ok = await this.ensureLoaded();
      if (!ok || !this.hasImportLibrary()) {
        return null;
      }
      const placesLib = (await google.maps.importLibrary('places')) as google.maps.PlacesLibrary;
      const {places} = await placesLib.Place.searchByText({
        textQuery: 'Uttambhagya Jewellers Bazar Peth Chawdi Chowk Manchar Pune Maharashtra',
        fields: [
          'displayName',
          'rating',
          'userRatingCount',
          'googleMapsURI',
          'googleMapsLinks',
          'location',
          'reviews',
        ],
        maxResultCount: 1,
      });

      const place = places?.[0];
      if (!place) {
        return null;
      }

      const mappedReviews: GoogleReview[] = (place.reviews || [])
        .map((r) => ({
          authorName: r.authorAttribution?.displayName?.trim() || 'Google User',
          authorUri: r.authorAttribution?.uri || undefined,
          authorPhotoUri: r.authorAttribution?.photoURI || undefined,
          rating: typeof r.rating === 'number' ? r.rating : 0,
          text: (r.text || r.originalText || '').trim(),
          relativePublishTimeDescription: r.relativePublishTimeDescription || undefined,
          googleMapsUri:
            r.googleMapsURI ||
            place.googleMapsLinks?.reviewsURI ||
            place.googleMapsURI ||
            defaultMapUrl,
          flagContentUri: r.flagContentURI || undefined,
        }))
        .filter((r) => r.text.length > 0 || r.rating > 0);

      const lat = place.location?.lat();
      const lng = place.location?.lng();
      const hasCoords =
        typeof lat === 'number' &&
        Number.isFinite(lat) &&
        typeof lng === 'number' &&
        Number.isFinite(lng);

      return {
        available: mappedReviews.length > 0,
        reason: mappedReviews.length > 0 ? undefined : 'no_reviews',
        placeName: place.displayName || undefined,
        rating: typeof place.rating === 'number' ? place.rating : undefined,
        userRatingCount:
          typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
        googleMapsUri: place.googleMapsURI || defaultMapUrl,
        reviewsUri: place.googleMapsLinks?.reviewsURI || place.googleMapsURI || defaultMapUrl,
        writeAReviewUri:
          place.googleMapsLinks?.writeAReviewURI || place.googleMapsURI || defaultMapUrl,
        location: hasCoords ? {latitude: lat, longitude: lng} : undefined,
        reviews: mappedReviews,
      };
    } catch {
      return null;
    }
  }
}

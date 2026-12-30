import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import {GoogleMap, MapAdvancedMarker} from '@angular/google-maps';
import {MatIconModule} from '@angular/material/icon';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {MapsLoaderService} from '../../services/maps-loader';

@Component({
  selector: 'app-showroom-map',
  imports: [GoogleMap, MapAdvancedMarker, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative w-full h-[380px] md:h-[440px] lg:h-full lg:min-h-[460px] bg-[#E6ECE8] border border-[#0F2420]/12 overflow-hidden">
      @if (mapsLoader.ready() && !mapsLoader.error() && !mapsLoader.quotaExceeded()) {
        <google-map
          width="100%"
          height="100%"
          [center]="center()"
          [zoom]="17"
          [options]="mapOptions()"
        >
          <map-advanced-marker
            [position]="center()"
            [title]="label()"
          />
        </google-map>
      } @else {
        <iframe
          [src]="embedMapUrl()"
          [title]="label() + ' location on Google Maps'"
          class="h-full w-full border-0"
          loading="lazy"
          allowfullscreen
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      }
      <a
        [href]="directionsUrl()"
        target="_blank"
        rel="noopener noreferrer"
        class="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-[#0F2420]/15 px-3.5 py-2 text-xs font-semibold text-[#0F2420] shadow-sm hover:border-[#BA9449] hover:text-[#135347] transition-colors"
      >
        <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#135347]">open_in_new</mat-icon>
        <span>Open Exact Pin on Google Maps</span>
      </a>
    </div>
  `,
})
export class ShowroomMap implements OnInit {
  readonly mapsLoader = inject(MapsLoaderService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sanitizer = inject(DomSanitizer);

  readonly lat = input<number>(19.005075);
  readonly lng = input<number>(73.942454);
  readonly label = input<string>('Uttambhagya Jewellers LLP, Manchar');
  readonly address = input<string>('H. No. 331, Uttambhagya Jewellers, Bazar Peth, Manchar, Ambegaon, Dist. Pune, Maharashtra 410503');
  readonly mapUrl = input<string>('https://share.google/JYOWfkQmNNIbPhpCI');

  private readonly safeLat = computed(() => {
    const v = this.lat();
    return typeof v === 'number' && Number.isFinite(v) ? v : 19.005075;
  });

  private readonly safeLng = computed(() => {
    const v = this.lng();
    return typeof v === 'number' && Number.isFinite(v) ? v : 73.942454;
  });

  readonly center = computed<google.maps.LatLngLiteral>(() => ({
    lat: this.safeLat(),
    lng: this.safeLng(),
  }));

  readonly embedMapUrl = computed<SafeResourceUrl>(() => {
    const lat = this.safeLat().toFixed(6);
    const lng = this.safeLng().toFixed(6);
    const rawUrl = `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${lat},${lng}!6i17`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
  });

  readonly mapOptions = computed<google.maps.MapOptions>(() => ({
    mapId: 'DEMO_MAP_ID',
    gestureHandling: 'cooperative',
    mapTypeControl: false,
    streetViewControl: true,
    fullscreenControl: true,
    internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
  }));

  readonly directionsUrl = computed(() => {
    const customUrl = this.mapUrl().trim();
    if (customUrl) {
      return customUrl;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${this.safeLat()},${this.safeLng()}&query=${encodeURIComponent(
      `${this.label()}, ${this.address()}`,
    )}`;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.mapsLoader.ensureLoaded();
    }
  }
}

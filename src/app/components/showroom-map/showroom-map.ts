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
import {MapsLoaderService} from '../../services/maps-loader';

@Component({
  selector: 'app-showroom-map',
  imports: [GoogleMap, MapAdvancedMarker, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative w-full h-[380px] md:h-[440px] lg:h-full lg:min-h-[460px] bg-[#E6ECE8] border border-[#0F2420]/12 overflow-hidden">
      @if (mapsLoader.ready() && !mapsLoader.error()) {
        <google-map
          width="100%"
          height="100%"
          [center]="center()"
          [zoom]="16"
          [options]="mapOptions()"
        >
          <map-advanced-marker
            [position]="center()"
            [title]="label()"
          />
        </google-map>
        <a
          [href]="directionsUrl()"
          target="_blank"
          rel="noopener noreferrer"
          class="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-[#0F2420]/15 px-3.5 py-2 text-xs font-semibold text-[#0F2420] shadow-sm hover:border-[#BA9449] hover:text-[#135347] transition-colors"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#135347]">open_in_new</mat-icon>
          <span>Open Exact Pin on Google Maps</span>
        </a>
      } @else {
        <div class="flex h-full w-full flex-col items-center justify-center p-8 text-center">
          <div class="w-12 h-12 rounded-full bg-[#135347]/10 flex items-center justify-center text-[#135347]">
            <mat-icon>location_on</mat-icon>
          </div>
          <h3 class="mt-4 font-editorial text-2xl font-semibold text-[#0F2420]">
            {{ label() }}
          </h3>
          <p class="mt-2 max-w-md text-sm text-[#0F2420]/70">
            {{ address() }}
          </p>
          <a
            [href]="directionsUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#135347] text-white hover:bg-[#0C3A31] transition-colors"
          >
            <mat-icon class="!text-[16px]">directions</mat-icon>
            <span>Open in Google Maps</span>
          </a>
        </div>
      }
    </div>
  `,
})
export class ShowroomMap implements OnInit {
  readonly mapsLoader = inject(MapsLoaderService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly lat = input<number>(19.0044);
  readonly lng = input<number>(73.9437);
  readonly label = input<string>('Uttambhagya Jewellers, Manchar');
  readonly address = input<string>('Bazar Peth, Chawdi Chowk, Manchar, Tal. Ambegaon, Dist. Pune');
  readonly mapUrl = input<string>('https://share.google/JYOWfkQmNNIbPhpCI');

  readonly center = computed<google.maps.LatLngLiteral>(() => ({
    lat: this.lat(),
    lng: this.lng(),
  }));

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
    return `https://www.google.com/maps/dir/?api=1&destination=${this.lat()},${this.lng()}&query=${encodeURIComponent(
      `${this.label()}, ${this.address()}`,
    )}`;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.mapsLoader.ensureLoaded();
    }
  }
}

import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {JewelleryCategory} from '../../models/store.models';

@Component({
  selector: 'app-category-motif',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="w-full h-full"
      aria-hidden="true"
    >
      @switch (motif()) {
        @case ('necklace') {
          <path d="M24 30C24 62 40 84 60 84C80 84 96 62 96 30" stroke="#BA9449" stroke-width="2" />
          <path d="M32 36C32 60 44 76 60 76C76 76 88 60 88 36" stroke="#BA9449" stroke-width="1.2" stroke-dasharray="3 3" />
          <circle cx="60" cy="88" r="7" stroke="#BA9449" stroke-width="1.8" fill="#F4F6F3" />
          <circle cx="60" cy="100" r="2.5" fill="#BA9449" />
          <circle cx="48" cy="84" r="2" fill="#BA9449" />
          <circle cx="72" cy="84" r="2" fill="#BA9449" />
        }
        @case ('bridal') {
          <path d="M20 26C20 66 38 90 60 90C82 90 100 66 100 26" stroke="#BA9449" stroke-width="2" />
          <path d="M30 30C30 58 43 78 60 78C77 78 90 58 90 30" stroke="#BA9449" stroke-width="1.5" />
          <polygon points="60,82 68,94 60,104 52,94" stroke="#BA9449" stroke-width="1.8" fill="#135347" fill-opacity="0.14" />
          <circle cx="42" cy="76" r="3" fill="#BA9449" />
          <circle cx="78" cy="76" r="3" fill="#BA9449" />
        }
        @case ('rings') {
          <ellipse cx="60" cy="68" rx="26" ry="22" stroke="#BA9449" stroke-width="2.2" />
          <ellipse cx="60" cy="68" rx="20" ry="16" stroke="#BA9449" stroke-width="1.1" />
          <polygon points="60,26 70,38 60,48 50,38" stroke="#BA9449" stroke-width="1.8" fill="#F4F6F3" />
          <line x1="50" y1="38" x2="70" y2="38" stroke="#BA9449" stroke-width="1.2" />
        }
        @case ('diamond') {
          <polygon points="36,44 84,44 96,60 60,96 24,60" stroke="#BA9449" stroke-width="2" fill="#BA9449" fill-opacity="0.08" />
          <polyline points="24,60 96,60" stroke="#BA9449" stroke-width="1.3" />
          <polyline points="36,44 48,60 60,96 72,60 84,44" stroke="#BA9449" stroke-width="1.3" />
        }
        @case ('bangles') {
          <ellipse cx="54" cy="62" rx="26" ry="26" stroke="#BA9449" stroke-width="2.2" />
          <ellipse cx="68" cy="58" rx="26" ry="26" stroke="#BA9449" stroke-width="1.8" />
          <circle cx="34" cy="46" r="2" fill="#BA9449" />
          <circle cx="88" cy="74" r="2" fill="#BA9449" />
        }
        @case ('earrings') {
          <circle cx="42" cy="38" r="6" stroke="#BA9449" stroke-width="1.8" />
          <path d="M32 64C32 52 52 52 52 64L55 74H29L32 64Z" stroke="#BA9449" stroke-width="1.8" />
          <circle cx="35" cy="80" r="2" fill="#BA9449" />
          <circle cx="42" cy="82" r="2" fill="#BA9449" />
          <circle cx="49" cy="80" r="2" fill="#BA9449" />
          <circle cx="78" cy="38" r="6" stroke="#BA9449" stroke-width="1.8" />
          <path d="M68 64C68 52 88 52 88 64L91 74H65L68 64Z" stroke="#BA9449" stroke-width="1.8" />
          <circle cx="71" cy="80" r="2" fill="#BA9449" />
          <circle cx="78" cy="82" r="2" fill="#BA9449" />
          <circle cx="85" cy="80" r="2" fill="#BA9449" />
        }
        @case ('mangalsutra') {
          <path d="M24 28C28 60 44 76 60 76C76 76 92 60 96 28" stroke="#0F2420" stroke-width="2" stroke-dasharray="4 4" />
          <circle cx="52" cy="82" r="7" stroke="#BA9449" stroke-width="2" fill="#F4F6F3" />
          <circle cx="68" cy="82" r="7" stroke="#BA9449" stroke-width="2" fill="#F4F6F3" />
          <circle cx="60" cy="94" r="3" fill="#BA9449" />
        }
        @case ('chains') {
          <rect x="34" y="34" width="18" height="32" rx="9" stroke="#BA9449" stroke-width="2" transform="rotate(-18 43 50)" />
          <rect x="52" y="44" width="18" height="32" rx="9" stroke="#BA9449" stroke-width="2" transform="rotate(18 61 60)" />
          <rect x="68" y="54" width="18" height="32" rx="9" stroke="#BA9449" stroke-width="2" transform="rotate(-18 77 70)" />
        }
        @case ('silver') {
          <circle cx="60" cy="60" r="28" stroke="#7E8A87" stroke-width="2" />
          <circle cx="60" cy="60" r="19" stroke="#BA9449" stroke-width="1.3" stroke-dasharray="3 3" />
          <path d="M60 42L64 56L78 60L64 64L60 78L56 64L42 60L56 56L60 42Z" stroke="#7E8A87" stroke-width="1.5" />
        }
        @case ('traditional') {
          <path d="M60 22C67 32 70 42 70 50C70 57 65.5 63 60 66C54.5 63 50 57 50 50C50 42 53 32 60 22Z" stroke="#BA9449" stroke-width="2" />
          <path d="M44 68C34 64 28 54 27 42C37 44 44 52 47 63" stroke="#BA9449" stroke-width="1.8" />
          <path d="M76 68C86 64 92 54 93 42C83 44 76 52 73 63" stroke="#BA9449" stroke-width="1.8" />
          <path d="M32 78C46 86 74 86 88 78" stroke="#BA9449" stroke-width="1.8" />
        }
        @default {
          <circle cx="60" cy="60" r="26" stroke="#BA9449" stroke-width="1.8" />
          <path d="M60 36L64 56L84 60L64 64L60 84L56 64L36 60L56 56L60 36Z" stroke="#BA9449" stroke-width="1.6" />
        }
      }
    </svg>
  `,
})
export class CategoryMotif {
  readonly motif = input<JewelleryCategory['motif']>('gold');
}

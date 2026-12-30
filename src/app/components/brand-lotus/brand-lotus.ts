import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-brand-lotus',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [style.width.px]="size()"
      [style.height.px]="size()"
      class="inline-flex items-center justify-center rounded-full overflow-hidden border border-[#BA9449]/75 bg-[#0B1C19] shrink-0 shadow-sm"
    >
      <img
        src="/assets/aistudio/image_6a6fdf1a.png"
        alt="Uttambhagya Jewellers LLP UBJ emblem"
        referrerpolicy="no-referrer"
        class="w-full h-full object-cover object-[37.75%_50%] scale-[1.16] translate-y-[4%]"
      />
    </span>
  `,
})
export class BrandLotus {
  readonly size = input<number>(38);
}

import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'ui-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nav class="ui-pagination" aria-label="Paginación">
    <button
      type="button"
      (click)="Changed.emit(Page() - 1)"
      [disabled]="Page() === 0"
      aria-label="Página anterior"
    >
      ←</button
    ><span
      >Página <strong>{{ Page() + 1 }}</strong> de {{ DisplayTotal() }}</span
    ><button
      type="button"
      (click)="Changed.emit(Page() + 1)"
      [disabled]="Page() + 1 >= TotalPages()"
      aria-label="Página siguiente"
    >
      →
    </button>
  </nav>`,
})
export class UiPagination {
  readonly Page = input.required<number>();
  readonly TotalPages = input.required<number>();
  readonly Changed = output<number>();
  readonly DisplayTotal = computed(() => Math.max(1, this.TotalPages()));
}

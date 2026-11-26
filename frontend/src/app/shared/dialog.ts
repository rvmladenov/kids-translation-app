import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * Modal dialog on top of the screen (native <dialog>: traps focus, dims the page).
 * Put the content and buttons inside. Escape emits `dismissed` when `dismissible` is true.
 */
@Component({
  selector: 'app-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dlg [attr.aria-labelledby]="labelledBy()" (cancel)="onCancel($event)">
      <ng-content />
    </dialog>
  `,
  styles: `
    dialog {
      width: min(400px, calc(100vw - 32px));
      border: none;
      border-radius: 32px;
      padding: 28px 22px 22px;
      background: var(--white);
      color: var(--ink);
      box-shadow: 0 20px 60px rgba(27, 35, 64, 0.25);
    }
    dialog::backdrop {
      background: rgba(27, 35, 64, 0.55);
    }
  `,
})
export class Dialog {
  readonly open = input(false);
  readonly dismissible = input(true);
  /** id of the dialog's heading, for screen readers */
  readonly labelledBy = input<string | null>(null);
  readonly dismissed = output<void>();

  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  constructor() {
    effect(() => {
      const el = this.dlg().nativeElement;
      if (this.open() && !el.open) el.showModal();
      if (!this.open() && el.open) el.close();
    });
  }

  protected onCancel(event: Event): void {
    event.preventDefault(); // the parent decides via `open`
    if (this.dismissible()) this.dismissed.emit();
  }
}

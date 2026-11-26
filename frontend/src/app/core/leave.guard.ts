import { CanDeactivateFn } from '@angular/router';

/** A page that may need to confirm before the kid leaves it (e.g. a running exam). */
export interface CanLeave {
  canLeave(): boolean | Promise<boolean>;
}

export const leaveGuard: CanDeactivateFn<CanLeave> = (page) => page.canLeave();

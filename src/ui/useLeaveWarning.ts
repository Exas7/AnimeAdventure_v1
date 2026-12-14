import { useEffect } from 'react';

/** Makes the browser ask before the page closes or reloads: the text is the browser's own. */
function askBeforeLeaving(event: BeforeUnloadEvent): void {
  event.preventDefault();
}

/** While `active`, closing or reloading the page asks for confirmation (spec 102, 2.2). */
export function useLeaveWarning(active: boolean): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    window.addEventListener('beforeunload', askBeforeLeaving);
    return () => window.removeEventListener('beforeunload', askBeforeLeaving);
  }, [active]);
}

import { useEffect } from 'react';

const APP_NAME = 'Recall';

/** The name in the browser tab, for example "Topics · Recall". Only "Recall" until it is known. */
export function usePageTitle(title: string | undefined): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}

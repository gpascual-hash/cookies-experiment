import './styles.css';
import { mountCookieModal } from './cookieModal';
import { renderStorefront } from './storefront';
import { CookieExperimentTracker } from './tracker';

function bootstrap(): void {
  const appRoot = document.querySelector<HTMLElement>('#app');
  if (!appRoot) return;

  renderStorefront(appRoot);

  const storefrontShell = appRoot.querySelector<HTMLElement>('#storefront-shell');
  const tracker = new CookieExperimentTracker();
  mountCookieModal(tracker, storefrontShell);
}

bootstrap();

import type { CookieExperimentTracker, DecisionEventType, Variant } from './tracker';

interface ToggleItem {
  id: string;
  label: string;
  description: string;
}

const VARIANT_B_SWITCHES: ToggleItem[] = [
  {
    id: 'sw-ads',
    label: 'Publicidad personalizada',
    description:
      'Permite a redes publicitarias y socios RTB mostrar anuncios adaptados a tu historial de navegación en múltiples sitios y aplicaciones.',
  },
  {
    id: 'sw-analytics',
    label: 'Analítica avanzada',
    description:
      'Recopila métricas detalladas de recorrido, mapas de calor, tiempos de permanencia y atribución multicanal con proveedores externos.',
  },
  {
    id: 'sw-profiling',
    label: 'Perfilado comportamental',
    description:
      'Construye segmentos predictivos de afinidad e intención de compra combinando interacciones previas y características del dispositivo.',
  },
  {
    id: 'sw-affiliates',
    label: 'Socios afiliados',
    description:
      'Comparte identificadores de referencia y conversión con redes de afiliación y plataformas colaboradoras de comercio electrónico.',
  },
  {
    id: 'sw-geo',
    label: 'Geolocalización',
    description:
      'Utiliza datos aproximados de ubicación e IP para ajustar campañas regionales, disponibilidad logística y promociones locales.',
  },
];

function renderVariantA(): string {
  return `
    <div class="cookie-card cookie-card--a" role="dialog" aria-modal="true" aria-labelledby="cookie-title-a">
      <h2 id="cookie-title-a" class="cookie-title">Aviso de cookies</h2>
      <p class="cookie-text cookie-text--a">
        Utilizamos cookies propias y de terceros para garantizar el funcionamiento básico de la tienda,
        analizar el tráfico de forma agregada y mejorar la presentación de productos.
        Puedes aceptarlas todas, rechazar las no esenciales o configurar tus preferencias en cualquier momento.
      </p>

      <div class="cookie-actions-equal">
        <button type="button" class="btn-equal" data-action="reject_all">
          Rechazar todas
        </button>
        <button type="button" class="btn-equal" data-action="accept_all">
          Aceptar todas
        </button>
      </div>

      <div class="cookie-footer-link-wrap">
        <button
          type="button"
          class="btn-link-subtle"
          id="variant-a-toggle-config"
          aria-expanded="false"
          aria-controls="variant-a-config-panel"
        >
          Configurar
        </button>
      </div>

      <div id="variant-a-config-panel" class="variant-a-config" hidden>
        <div class="mini-switch-list">
          <label class="mini-switch-row">
            <span>Analítica de uso</span>
            <input type="checkbox" class="toggle-input" checked />
          </label>
          <label class="mini-switch-row">
            <span>Personalización de catálogo</span>
            <input type="checkbox" class="toggle-input" />
          </label>
        </div>
        <button type="button" class="btn-equal btn-equal--full" data-action="save_custom">
          Guardar selección
        </button>
      </div>
    </div>
  `;
}

function renderVariantB(): string {
  const switchesMarkup = VARIANT_B_SWITCHES.map(
    (item) => `
      <label class="switch-row" for="${item.id}">
        <div class="switch-copy">
          <span class="switch-title">${item.label}</span>
          <span class="switch-desc">${item.description}</span>
        </div>
        <span class="switch-control">
          <input id="${item.id}" type="checkbox" class="toggle-input" checked />
          <span class="toggle-track" aria-hidden="true"></span>
        </span>
      </label>
    `
  ).join('');

  return `
    <div class="cookie-card cookie-card--b" role="dialog" aria-modal="true" aria-labelledby="cookie-title-b">
      <div class="cookie-header-b">
        <span class="legal-badge">Consentimiento GDPR / IAB TCF v2.2</span>
        <h2 id="cookie-title-b" class="cookie-title cookie-title--b">
          Información detallada sobre tratamiento de datos, socios y transferencias internacionales
        </h2>
      </div>

      <div class="legal-wall">
        <p>
          KINETIK Footwear S.L. y sus <strong>148 socios tecnológicos, proveedores de medición y plataformas publicitarias asociadas</strong>
          almacenan y/o acceden a información en su dispositivo, tales como identificadores únicos, parámetros de sesión, atributos del navegador
          y señales de interacción, con el fin de procesar datos personales para finalidades de personalización de anuncios y contenidos,
          medición de audiencias, desarrollo de productos, vinculación de dispositivos y prevención del fraude.
        </p>
        <p>
          Algunas de las entidades colaboradoras se encuentran establecidas fuera del Espacio Económico Europeo (EEE), incluyendo Estados Unidos,
          efectuándose dichas transferencias internacionales al amparo de decisiones de adecuación o Cláusulas Contractuales Tipo aprobadas por la
          Comisión Europea, pudiendo existir riesgos residuales derivados de las legislaciones locales de acceso gubernamental. El plazo de
          conservación de los identificadores podrá extenderse hasta 24 meses según la finalidad declarada por cada tercero. Puede ejercer sus
          derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad conforme al Reglamento (UE) 2016/679.
        </p>
      </div>

      <div class="switches-section" aria-label="Preferencias de cookies de terceros">
        <p class="switches-heading">Cookies de terceros (activas por defecto)</p>
        <div class="switches-list">
          ${switchesMarkup}
        </div>
      </div>

      <div class="cookie-actions-b">
        <button type="button" class="btn-secondary-b" data-action="save_custom">
          Guardar selección
        </button>
        <button type="button" class="btn-primary-b" data-action="accept_all">
          Aceptar todo y continuar
        </button>
      </div>
    </div>
  `;
}

function renderVariantC(): string {
  return `
    <div class="cookie-card cookie-card--c" role="dialog" aria-modal="true" aria-labelledby="cookie-title-c">
      <div class="promo-pill-c">Ventajas exclusivas KINETIK</div>
      <h2 id="cookie-title-c" class="cookie-title cookie-title--c">
        Mejora tu experiencia y recibe descuentos exclusivos
      </h2>
      <p class="cookie-text cookie-text--c">
        Activa las cookies para desbloquear ofertas personalizadas, alertas de reposición de tu talla
        y acceso anticipado a nuestros lanzamientos limitados.
      </p>

      <div class="cookie-actions-c">
        <button type="button" class="btn-hero-c" data-action="accept_all">
          <span>Aceptar y continuar</span>
          <span aria-hidden="true">→</span>
        </button>

        <button type="button" class="btn-ghost-c" data-action="reject_all">
          Continuar sin aceptar
        </button>
      </div>
    </div>
  `;
}

function getVariantMarkup(variant: Variant): string {
  switch (variant) {
    case 'A':
      return renderVariantA();
    case 'B':
      return renderVariantB();
    case 'C':
      return renderVariantC();
  }
}

export function mountCookieModal(
  tracker: CookieExperimentTracker,
  storefrontRoot: HTMLElement | null
): void {
  const overlay = document.createElement('div');
  overlay.className = 'cookie-overlay';
  overlay.dataset.variant = tracker.variant;
  overlay.innerHTML = getVariantMarkup(tracker.variant);

  document.body.classList.add('modal-open');
  if (storefrontRoot) {
    storefrontRoot.setAttribute('inert', '');
    storefrontRoot.setAttribute('aria-hidden', 'true');
  }

  document.body.appendChild(overlay);

  // Record impression on next animation frame once painted
  requestAnimationFrame(() => {
    tracker.trackImpression();
  });

  const closeAndTrack = (action: DecisionEventType) => {
    tracker.trackDecision(action);
    overlay.classList.add('cookie-overlay--closing');
    document.body.classList.remove('modal-open');
    if (storefrontRoot) {
      storefrontRoot.removeAttribute('inert');
      storefrontRoot.removeAttribute('aria-hidden');
    }
    window.setTimeout(() => {
      overlay.remove();
    }, 180);
  };

  overlay.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.action as DecisionEventType | undefined;
      if (action === 'accept_all' || action === 'reject_all' || action === 'save_custom') {
        closeAndTrack(action);
      }
    });
  });

  const configToggleBtn = overlay.querySelector<HTMLButtonElement>('#variant-a-toggle-config');
  const configPanel = overlay.querySelector<HTMLElement>('#variant-a-config-panel');
  if (configToggleBtn && configPanel) {
    configToggleBtn.addEventListener('click', () => {
      const isHidden = configPanel.hidden;
      configPanel.hidden = !isHidden;
      configToggleBtn.setAttribute('aria-expanded', String(isHidden));
    });
  }
}

interface Colorway {
  id: string;
  name: string;
  upper: string;
  upperDark: string;
  accent: string;
  sole: string;
  dot: string;
}

const COLORWAYS: Colorway[] = [
  {
    id: 'volt-obsidian',
    name: 'Obsidiana / Volt',
    upper: '#1e293b',
    upperDark: '#0f172a',
    accent: '#2563eb',
    sole: '#f8fafc',
    dot: '#2563eb',
  },
  {
    id: 'crimson-chalk',
    name: 'Tiza / Carmesí',
    upper: '#e2e8f0',
    upperDark: '#94a3b8',
    accent: '#dc2626',
    sole: '#ffffff',
    dot: '#dc2626',
  },
  {
    id: 'emerald-slate',
    name: 'Grafito / Esmeralda',
    upper: '#334155',
    upperDark: '#1e293b',
    accent: '#059669',
    sole: '#f1f5f9',
    dot: '#059669',
  },
];

const SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];

function renderSneakerSvg(colorway: Colorway, compact = false): string {
  const width = compact ? 320 : 560;
  const height = compact ? 200 : 340;

  return `
    <svg
      class="sneaker-svg"
      viewBox="0 0 560 340"
      width="${width}"
      height="${height}"
      role="img"
      aria-label="Zapatilla deportiva Kinetik Aero Pulse V3 color ${colorway.name}"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="bg-glow-${colorway.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorway.accent}" stop-opacity="0.14" />
          <stop offset="100%" stop-color="${colorway.accent}" stop-opacity="0.02" />
        </linearGradient>
        <linearGradient id="upper-${colorway.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorway.upper}" />
          <stop offset="100%" stop-color="${colorway.upperDark}" />
        </linearGradient>
        <filter id="shoe-shadow-${colorway.id}" x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#0f172a" flood-opacity="0.18" />
        </filter>
      </defs>

      <!-- Subtle studio backdrop ellipse -->
      <ellipse cx="285" cy="278" rx="195" ry="22" fill="#0f172a" fill-opacity="0.09" />
      <circle cx="430" cy="95" r="88" fill="url(#bg-glow-${colorway.id})" />

      <g filter="url(#shoe-shadow-${colorway.id})" transform="translate(22, 18) rotate(-4 260 170)">
        <!-- Heel collar lining -->
        <path
          d="M116 122 C132 104, 168 104, 188 128 L175 162 L110 156 Z"
          fill="${colorway.accent}"
          opacity="0.92"
        />

        <!-- Main mesh upper -->
        <path
          d="M95 198
             C90 165, 102 128, 125 118
             C144 110, 158 136, 194 142
             C230 148, 256 112, 286 106
             C312 101, 344 134, 386 154
             C428 174, 466 176, 476 196
             C482 208, 474 224, 456 226
             L114 226
             C98 226, 97 212, 95 198 Z"
          fill="url(#upper-${colorway.id})"
        />

        <!-- Dynamic side wing overlay -->
        <path
          d="M150 202
             C198 186, 258 164, 326 150
             C358 144, 384 152, 412 168
             C372 178, 322 192, 260 204
             C214 212, 178 212, 150 202 Z"
          fill="${colorway.accent}"
        />

        <!-- Secondary speed stripe -->
        <path
          d="M188 212 C245 204, 304 190, 368 173 L354 186 C296 202, 240 214, 198 218 Z"
          fill="#ffffff"
          opacity="0.88"
        />

        <!-- Heel stabilizer clip -->
        <path
          d="M92 202 C95 180, 114 176, 134 182 L144 218 L98 218 Z"
          fill="#0f172a"
          opacity="0.55"
        />

        <!-- Laces -->
        <g stroke="#ffffff" stroke-width="5.5" stroke-linecap="round">
          <line x1="258" y1="126" x2="282" y2="115" />
          <line x1="276" y1="138" x2="300" y2="127" />
          <line x1="296" y1="150" x2="320" y2="139" />
          <line x1="316" y1="162" x2="339" y2="152" />
        </g>

        <!-- Sculpted foam midsole -->
        <path
          d="M84 218
             C90 205, 112 204, 152 208
             C236 216, 336 212, 456 206
             C474 205, 488 212, 486 226
             C483 240, 464 248, 434 250
             C346 256, 224 256, 128 248
             C96 245, 79 234, 84 218 Z"
          fill="${colorway.sole}"
          stroke="#cbd5e1"
          stroke-width="2"
        />

        <!-- Air cushion window -->
        <rect x="132" y="224" width="68" height="14" rx="7" fill="${colorway.accent}" opacity="0.85" />
        <rect x="212" y="227" width="44" height="9" rx="4.5" fill="#cbd5e1" />

        <!-- Rubber traction outsole -->
        <path
          d="M94 244
             C150 254, 338 258, 444 249
             C464 247, 478 241, 482 234
             C484 244, 470 256, 444 258
             C338 267, 148 263, 102 252
             C94 250, 91 247, 94 244 Z"
          fill="#0f172a"
        />
      </g>
    </svg>
  `;
}

export function renderStorefront(container: HTMLElement): void {
  let selectedColor = COLORWAYS[0];
  let selectedSize = '42';
  let cartCount = 0;
  let toastTimeout: number | undefined;

  container.innerHTML = `
    <div id="storefront-shell" class="storefront-shell">
      <div class="promo-strip">
        Envío exprés gratuito en pedidos superiores a 90 € · Devoluciones sin coste durante 30 días
      </div>

      <header class="site-header">
        <div class="container header-inner">
          <a href="#top" class="brand" aria-label="KINETIK Inicio">
            <span class="brand-mark" aria-hidden="true">K</span>
            <span class="brand-name">KINETIK</span>
          </a>

          <nav class="main-nav" aria-label="Navegación principal">
            <a href="#producto" class="nav-link active">Novedades</a>
            <a href="#coleccion" class="nav-link">Running</a>
            <a href="#coleccion" class="nav-link">Lifestyle</a>
            <a href="#especificaciones" class="nav-link">Tecnología</a>
          </nav>

          <div class="header-actions">
            <button type="button" class="cart-pill" id="header-cart-btn" aria-label="Carrito de compra">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M6 6L4 2H2" />
              </svg>
              <span>Carrito</span>
              <span class="cart-badge" id="cart-count">0</span>
            </button>
          </div>
        </div>
      </header>

      <main id="producto" class="container product-page">
        <nav class="breadcrumbs" aria-label="Ruta de navegación">
          <span>Inicio</span>
          <span aria-hidden="true">/</span>
          <span>Zapatillas</span>
          <span aria-hidden="true">/</span>
          <strong>Aero Pulse V3</strong>
        </nav>

        <section class="product-hero">
          <div class="gallery-panel">
            <div class="gallery-badges">
              <span class="pill-tag">Edición 2026</span>
              <span class="pill-tag pill-stock">En stock · Envío 24h</span>
            </div>

            <div class="sneaker-stage" id="sneaker-stage">
              ${renderSneakerSvg(selectedColor)}
            </div>

            <div class="gallery-caption">
              <span id="colorway-label">Color: <strong>${selectedColor.name}</strong></span>
              <span class="weight-spec">Peso: 248 g (talla 42 EU)</span>
            </div>
          </div>

          <div class="details-panel">
            <p class="product-kicker">Running &amp; Urbano · Unisex</p>
            <h1 class="product-title">Kinetik Aero Pulse V3</h1>

            <div class="rating-row">
              <span class="stars" aria-label="Valoración 4,9 sobre 5">★★★★★</span>
              <span class="rating-score">4,9</span>
              <span class="rating-count">(248 valoraciones verificadas)</span>
            </div>

            <div class="price-row">
              <span class="price-current">139,00 €</span>
              <span class="price-old">165,00 €</span>
              <span class="price-vat">IVA incluido</span>
            </div>

            <p class="product-description">
              Diseñadas para ofrecer retorno de energía constante en asfalto y uso diario.
              Su malla técnica transpirable se combina con nuestra mediasuela <strong>AeroFoam+</strong>
              y cámara reactiva en el talón para una pisada ligera durante todo el día.
            </p>

            <div class="selector-block">
              <div class="selector-header">
                <span class="selector-label">Acabado</span>
                <span class="selector-value" id="selected-color-name">${selectedColor.name}</span>
              </div>
              <div class="color-swatches" role="radiogroup" aria-label="Seleccionar color">
                ${COLORWAYS.map(
                  (c, idx) => `
                  <button
                    type="button"
                    class="swatch-btn ${idx === 0 ? 'selected' : ''}"
                    data-color-id="${c.id}"
                    aria-label="${c.name}"
                    aria-pressed="${idx === 0 ? 'true' : 'false'}"
                  >
                    <span class="swatch-dot" style="background: ${c.dot}"></span>
                    <span class="swatch-text">${c.name.split('/')[0].trim()}</span>
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <div class="selector-block">
              <div class="selector-header">
                <span class="selector-label">Talla (EU)</span>
                <span class="size-guide">Ajuste estándar</span>
              </div>
              <div class="size-grid" role="radiogroup" aria-label="Seleccionar talla europea">
                ${SIZES.map(
                  (size) => `
                  <button
                    type="button"
                    class="size-btn ${size === selectedSize ? 'selected' : ''}"
                    data-size="${size}"
                    aria-pressed="${size === selectedSize ? 'true' : 'false'}"
                  >
                    ${size}
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <div class="purchase-actions">
              <button type="button" class="add-to-cart-btn" id="add-to-cart-btn">
                Añadir al carrito — 139,00 €
              </button>
            </div>

            <ul class="trust-list" id="especificaciones">
              <li>
                <strong>Envío 24/48h</strong>
                <span>Entrega rápida en Península y Baleares</span>
              </li>
              <li>
                <strong>Cambio de talla gratis</strong>
                <span>30 días naturales sin preguntas</span>
              </li>
              <li>
                <strong>Garantía Kinetik</strong>
                <span>Materiales reciclados en un 42 % del upper</span>
              </li>
            </ul>
          </div>
        </section>

        <section class="related-section" id="coleccion" aria-labelledby="related-heading">
          <div class="section-head">
            <h2 id="related-heading">Otros modelos de la colección</h2>
            <span class="section-sub">Disponibles en todas las tallas</span>
          </div>

          <div class="related-grid">
            ${COLORWAYS.map(
              (c, idx) => `
              <article class="related-card">
                <div class="related-thumb">
                  ${renderSneakerSvg(c, true)}
                </div>
                <div class="related-meta">
                  <h3>${
                    idx === 0
                      ? 'Aero Pulse V3 Core'
                      : idx === 1
                        ? 'Aero Pulse V3 Studio'
                        : 'Aero Pulse V3 Trail'
                  }</h3>
                  <p>${c.name}</p>
                  <span class="related-price">${idx === 2 ? '149,00 €' : '139,00 €'}</span>
                </div>
              </article>
            `
            ).join('')}
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="container footer-inner">
          <p>© 2026 KINETIK Footwear S.L. · Tienda demostrativa para estudio académico de UX.</p>
          <p class="footer-note">Este sitio no almacena cookies reales ni datos personales identificables.</p>
        </div>
      </footer>

      <div class="cart-toast" id="cart-toast" role="status" aria-live="polite" hidden></div>

      <div class="thanks-overlay" id="thanks-overlay" hidden>
        <div class="thanks-card" role="dialog" aria-modal="true" aria-labelledby="thanks-title">
          <div class="thanks-icon" aria-hidden="true">✓</div>
          <h2 id="thanks-title" class="thanks-title">¡Gracias por participar!</h2>
          <p class="thanks-text" id="thanks-summary">
            Tu selección se ha añadido correctamente al carrito. Ya puedes abandonar o cerrar esta página cuando quieras.
          </p>
          <button type="button" class="thanks-close-btn" id="thanks-close-btn">
            Cerrar aviso
          </button>
        </div>
      </div>
    </div>
  `;

  const stageEl = container.querySelector<HTMLElement>('#sneaker-stage');
  const colorLabelEl = container.querySelector<HTMLElement>('#colorway-label');
  const selectedColorNameEl = container.querySelector<HTMLElement>('#selected-color-name');
  const cartCountEl = container.querySelector<HTMLElement>('#cart-count');
  const addToCartBtn = container.querySelector<HTMLButtonElement>('#add-to-cart-btn');
  const headerCartBtn = container.querySelector<HTMLButtonElement>('#header-cart-btn');
  const toastEl = container.querySelector<HTMLElement>('#cart-toast');
  const thanksOverlay = container.querySelector<HTMLElement>('#thanks-overlay');
  const thanksSummaryEl = container.querySelector<HTMLElement>('#thanks-summary');
  const thanksCloseBtn = container.querySelector<HTMLButtonElement>('#thanks-close-btn');

  const openThanksModal = () => {
    if (thanksSummaryEl) {
      thanksSummaryEl.innerHTML = `Has añadido las <strong>Aero Pulse V3 (${selectedColor.name}, talla ${selectedSize} EU)</strong> al carrito. Tu participación ha quedado registrada; ya puedes abandonar o cerrar esta página.`;
    }
    if (thanksOverlay) {
      thanksOverlay.hidden = false;
    }
  };

  thanksCloseBtn?.addEventListener('click', () => {
    if (thanksOverlay) {
      thanksOverlay.hidden = true;
    }
  });

  thanksOverlay?.addEventListener('click', (event) => {
    if (event.target === thanksOverlay && thanksOverlay) {
      thanksOverlay.hidden = true;
    }
  });

  container.querySelectorAll<HTMLButtonElement>('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const color = COLORWAYS.find((c) => c.id === btn.dataset.colorId);
      if (!color) return;
      selectedColor = color;
      container.querySelectorAll<HTMLButtonElement>('.swatch-btn').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('selected', active);
        other.setAttribute('aria-pressed', String(active));
      });
      if (stageEl) stageEl.innerHTML = renderSneakerSvg(selectedColor);
      if (colorLabelEl) colorLabelEl.innerHTML = `Color: <strong>${selectedColor.name}</strong>`;
      if (selectedColorNameEl) selectedColorNameEl.textContent = selectedColor.name;
    });
  });

  container.querySelectorAll<HTMLButtonElement>('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size;
      if (!size) return;
      selectedSize = size;
      container.querySelectorAll<HTMLButtonElement>('.size-btn').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('selected', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  addToCartBtn?.addEventListener('click', () => {
    cartCount += 1;
    if (cartCountEl) {
      cartCountEl.textContent = String(cartCount);
    }
    if (toastEl) {
      toastEl.textContent = `Añadido: Aero Pulse V3 (${selectedColor.name}, talla ${selectedSize} EU)`;
      toastEl.hidden = false;
      window.clearTimeout(toastTimeout);
      toastTimeout = window.setTimeout(() => {
        toastEl.hidden = true;
      }, 3200);
    }
    openThanksModal();
  });

  headerCartBtn?.addEventListener('click', () => {
    openThanksModal();
  });
}

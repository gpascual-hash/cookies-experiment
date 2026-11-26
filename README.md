# Experimento UX sobre Fricción en Avisos de Cookies

Aplicación web ligera en **TypeScript + Vite + Cloudflare Pages Functions + Cloudflare D1** para un estudio académico de UX sobre fricción en banners de consentimiento de cookies, sin almacenar cookies reales ni `localStorage`.

## Variantes del experimento

La asignación es aleatoria (33 % cada una) y puede forzarse por URL para pruebas:

- **`?v=A` (Control minimalista):** Texto neutral de 3 líneas, dos botones al mismo nivel visual (*Rechazar todas* / *Aceptar todas*) y enlace discreto *Configurar*.
- **`?v=B` (Sobrecarga informativa):** Párrafo legal extenso sobre socios y transferencias internacionales, 5 interruptores activados por defecto (*Publicidad personalizada*, *Analítica avanzada*, *Perfilado comportamental*, *Socios afiliados*, *Geolocalización*), botón principal *Aceptar todo y continuar* y secundario *Guardar selección*.
- **`?v=C` (Fricción asimétrica):** Texto persuasivo breve, botón llamativo *Aceptar y continuar* y enlace discreto *Continuar sin aceptar*.

## Endpoints API

- `POST /api/track`: Registra eventos (`impression`, `accept_all`, `reject_all`, `save_custom`, `bounce`) en Cloudflare D1 con `decision_ms` y detección `mobile`/`desktop`.
- `GET /api/export?key=tfg2026`: Devuelve resumen JSON agregado por variante.
- `GET /api/export?key=tfg2026&format=csv`: Descarga el archivo `experimento_cookies.csv` con todos los eventos registrados.

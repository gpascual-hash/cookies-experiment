export type Variant = 'A' | 'B';

export type DecisionEventType = 'accept_all' | 'reject_all' | 'save_custom';

export type TrackEventType = 'impression' | DecisionEventType | 'bounce';

interface TrackEventPayload {
  session_id: string;
  variant: Variant;
  event_type: TrackEventType;
  decision_ms: number | null;
}

const VALID_VARIANTS: readonly Variant[] = ['A', 'B'];
const TRACK_ENDPOINT = '/api/track';

export function resolveVariant(search: string = window.location.search): Variant {
  const params = new URLSearchParams(search);
  const forced = params.get('v')?.trim().toUpperCase();
  if (forced === 'A' || forced === 'B') {
    return forced;
  }
  const index = Math.floor(Math.random() * VALID_VARIANTS.length);
  return VALID_VARIANTS[index];
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback for non-secure contexts without persisting anything
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex
    .slice(6, 8)
    .join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

function sendPayload(payload: TrackEventPayload): void {
  const serialized = JSON.stringify(payload);

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const blob = new Blob([serialized], { type: 'application/json' });
      const queued = navigator.sendBeacon(TRACK_ENDPOINT, blob);
      if (queued) {
        return;
      }
    } catch {
      // Fall through to fetch keepalive fallback
    }
  }

  try {
    void fetch(TRACK_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: serialized,
      keepalive: true,
    }).catch(() => {
      // Silently ignore network errors so UX is never interrupted
    });
  } catch {
    // Ignore synchronous fetch exceptions
  }
}

export class CookieExperimentTracker {
  public readonly sessionId: string;
  public readonly variant: Variant;

  private impressionTimestamp: number | null = null;
  private hasDecided = false;
  private hasBounced = false;
  private readonly handlePageHide: () => void;

  constructor(variant?: Variant) {
    this.sessionId = generateSessionId();
    this.variant = variant ?? resolveVariant();

    this.handlePageHide = () => {
      if (this.impressionTimestamp === null || this.hasDecided || this.hasBounced) {
        return;
      }
      this.hasBounced = true;
      const elapsedMs = Math.max(0, Math.round(performance.now() - this.impressionTimestamp));
      sendPayload({
        session_id: this.sessionId,
        variant: this.variant,
        event_type: 'bounce',
        decision_ms: elapsedMs,
      });
    };

    window.addEventListener('pagehide', this.handlePageHide);
  }

  public trackImpression(): void {
    if (this.impressionTimestamp !== null) {
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.webdriver === true) {
      return;
    }
    if (
      typeof document !== 'undefined' &&
      (document as Document & { prerendering?: boolean }).prerendering
    ) {
      document.addEventListener(
        'prerenderingchange',
        () => {
          this.trackImpression();
        },
        { once: true }
      );
      return;
    }

    this.impressionTimestamp = performance.now();
    sendPayload({
      session_id: this.sessionId,
      variant: this.variant,
      event_type: 'impression',
      decision_ms: null,
    });
  }

  public trackDecision(eventType: DecisionEventType): number {
    if (this.hasDecided) {
      return 0;
    }
    this.hasDecided = true;
    const baseTime = this.impressionTimestamp ?? performance.now();
    const decisionMs = Math.max(0, Math.round(performance.now() - baseTime));

    sendPayload({
      session_id: this.sessionId,
      variant: this.variant,
      event_type: eventType,
      decision_ms: decisionMs,
    });

    window.removeEventListener('pagehide', this.handlePageHide);
    return decisionMs;
  }
}

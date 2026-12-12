import type { DeviceType, Env, EventType, Variant } from '../types';

const VALID_VARIANTS = new Set<Variant>(['A', 'B']);
const VALID_EVENTS = new Set<EventType>([
  'impression',
  'accept_all',
  'reject_all',
  'save_custom',
  'bounce',
]);
const DEFAULT_HASH_SALT = 'kinetik-tfg2026-salt';

interface TrackPayload {
  session_id: string;
  variant: Variant;
  event_type: EventType;
  decision_ms: number | null;
}

function detectDeviceType(userAgent: string | null): DeviceType {
  if (!userAgent) return 'desktop';
  const mobileRegex =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i;
  return mobileRegex.test(userAgent) ? 'mobile' : 'desktop';
}

const BOT_UA_REGEX =
  /bot\b|crawler|spider|slurp|whatsapp|telegrambot|twitterbot|facebookexternalhit|facebot|linkedinbot|slackbot|discordbot|embedly|applebot|bingbot|googlebot|bytespider|headlesschrome|phantomjs|lighthouse|pagespeed|curl\/|wget\/|python-requests|node-fetch|axios\/|go-http-client|cf-ray-preview|snapchat|pinterest|redditbot|semrush|ahrefs|mj12bot|yandex/i;

function isBotOrPrefetch(request: Request): boolean {
  const userAgent = request.headers.get('User-Agent')?.trim() ?? '';
  if (!userAgent || BOT_UA_REGEX.test(userAgent)) {
    return true;
  }

  const purpose = (
    request.headers.get('Purpose') ??
    request.headers.get('Sec-Purpose') ??
    ''
  ).toLowerCase();

  return purpose.includes('prefetch') || purpose.includes('preview');
}

async function computeVisitorHash(
  request: Request,
  salt: string
): Promise<string> {
  const ip =
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ??
    'unknown';
  const userAgent = request.headers.get('User-Agent') ?? 'unknown';
  const raw = `${salt}:${ip}:${userAgent}`;
  const encoded = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

function validatePayload(raw: unknown): TrackPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;

  if (
    typeof data.session_id !== 'string' ||
    data.session_id.trim().length < 8 ||
    data.session_id.length > 128
  ) {
    return null;
  }

  if (
    typeof data.variant !== 'string' ||
    !VALID_VARIANTS.has(data.variant as Variant)
  ) {
    return null;
  }

  if (
    typeof data.event_type !== 'string' ||
    !VALID_EVENTS.has(data.event_type as EventType)
  ) {
    return null;
  }

  let decisionMs: number | null = null;
  if (data.decision_ms !== undefined && data.decision_ms !== null) {
    if (
      typeof data.decision_ms !== 'number' ||
      !Number.isFinite(data.decision_ms) ||
      data.decision_ms < 0 ||
      data.decision_ms > 3_600_000
    ) {
      return null;
    }
    decisionMs = Math.round(data.decision_ms);
  }

  return {
    session_id: data.session_id.trim(),
    variant: data.variant as Variant,
    event_type: data.event_type as EventType,
    decision_ms: decisionMs,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    if (isBotOrPrefetch(context.request)) {
      return jsonResponse({ ok: true, ignored: 'bot_or_prefetch' }, 200);
    }

    const rawText = await context.request.text();
    if (!rawText) {
      return jsonResponse({ error: 'Empty request body' }, 400);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }

    const payload = validatePayload(parsed);
    if (!payload) {
      return jsonResponse({ error: 'Invalid event fields' }, 400);
    }

    const deviceType = detectDeviceType(context.request.headers.get('User-Agent'));
    const visitorHash = await computeVisitorHash(
      context.request,
      context.env.HASH_SALT || DEFAULT_HASH_SALT
    );

    const existing = await context.env.DB.prepare(
      `SELECT 1 AS found
       FROM cookie_events
       WHERE visitor_hash = ? AND session_id != ?
       LIMIT 1`
    )
      .bind(visitorHash, payload.session_id)
      .first<{ found: number }>();

    const isRepeat = existing ? 1 : 0;

    await context.env.DB.prepare(
      `INSERT INTO cookie_events (
         session_id,
         variant,
         event_type,
         decision_ms,
         device_type,
         visitor_hash,
         is_repeat
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        payload.session_id,
        payload.variant,
        payload.event_type,
        payload.decision_ms,
        deviceType,
        visitorHash,
        isRepeat
      )
      .run();

    return jsonResponse({ ok: true, is_repeat: isRepeat === 1 }, 201);
  } catch (err) {
    console.error('Error recording cookie event:', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
};

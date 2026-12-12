import type { Env, Variant } from '../types';

interface CookieEventRow {
  id: number;
  session_id: string;
  variant: Variant;
  event_type: string;
  decision_ms: number | null;
  device_type: string;
  visitor_hash: string | null;
  is_repeat: number;
  created_at: string;
}

interface VariantSummaryRow {
  variant: Variant;
  total_sessions: number;
  repeat_sessions: number;
  accept_count: number;
  reject_count: number;
  custom_count: number;
  bounce_count: number;
  avg_decision_ms: number | null;
}

const DEFAULT_ADMIN_KEY = 'tfg2026';
const ALL_VARIANTS: Variant[] = ['A', 'B'];

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const providedKey = url.searchParams.get('key');
  const expectedKey = context.env.ADMIN_KEY || DEFAULT_ADMIN_KEY;

  if (!providedKey || providedKey !== expectedKey) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const format = url.searchParams.get('format')?.toLowerCase();

  try {
    if (format === 'csv') {
      const { results } = await context.env.DB.prepare(
        `SELECT id, session_id, variant, event_type, decision_ms, device_type, visitor_hash, is_repeat, created_at
         FROM cookie_events
         ORDER BY id ASC`
      ).all<CookieEventRow>();

      const header = [
        'id',
        'session_id',
        'variant',
        'event_type',
        'decision_ms',
        'device_type',
        'visitor_hash',
        'is_repeat',
        'created_at',
      ].join(',');

      const lines = (results ?? []).map((row) =>
        [
          escapeCsvCell(row.id),
          escapeCsvCell(row.session_id),
          escapeCsvCell(row.variant),
          escapeCsvCell(row.event_type),
          escapeCsvCell(row.decision_ms),
          escapeCsvCell(row.device_type),
          escapeCsvCell(row.visitor_hash),
          escapeCsvCell(row.is_repeat),
          escapeCsvCell(row.created_at),
        ].join(',')
      );

      const csvContent = [header, ...lines].join('\r\n') + '\r\n';

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="experimento_cookies.csv"',
          'Cache-Control': 'no-store',
        },
      });
    }

    if (format === 'sessions_csv') {
      const { results } = await context.env.DB.prepare(
        `WITH session_summary AS (
           SELECT
             session_id,
             variant,
             MAX(is_repeat) AS is_repeat_session,
             MAX(CASE WHEN event_type = 'accept_all' THEN 1 ELSE 0 END) AS did_accept,
             MAX(CASE WHEN event_type = 'reject_all' THEN 1 ELSE 0 END) AS did_reject,
             MAX(CASE WHEN event_type = 'save_custom' THEN 1 ELSE 0 END) AS did_custom,
             MIN(CASE
               WHEN event_type IN ('accept_all', 'reject_all', 'save_custom')
               THEN decision_ms
             END) AS decision_ms,
             MAX(device_type) AS device_type,
             MIN(created_at) AS created_at
           FROM cookie_events
           WHERE variant IN ('A', 'B')
           GROUP BY variant, session_id
         )
         SELECT
           session_id,
           variant,
           CASE
             WHEN did_accept = 1 THEN 'acepto'
             WHEN did_reject = 1 THEN 'rechazo'
             WHEN did_custom = 1 THEN 'personalizo'
             ELSE 'abandono'
           END AS resultado,
           decision_ms,
           device_type,
           created_at
         FROM session_summary
         WHERE is_repeat_session = 0
         ORDER BY created_at ASC`
      ).all<{
        session_id: string;
        variant: string;
        resultado: string;
        decision_ms: number | null;
        device_type: string;
        created_at: string;
      }>();

      const header = [
        'session_id',
        'variant',
        'resultado',
        'decision_ms',
        'device_type',
        'created_at',
      ].join(',');

      const lines = (results ?? []).map((row) =>
        [
          escapeCsvCell(row.session_id),
          escapeCsvCell(row.variant),
          escapeCsvCell(row.resultado),
          escapeCsvCell(row.decision_ms),
          escapeCsvCell(row.device_type),
          escapeCsvCell(row.created_at),
        ].join(',')
      );

      const csvContent = [header, ...lines].join('\r\n') + '\r\n';

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="experimento_sesiones.csv"',
          'Cache-Control': 'no-store',
        },
      });
    }

    const { results } = await context.env.DB.prepare(
      `WITH session_summary AS (
         SELECT
           variant,
           session_id,
           MAX(is_repeat) AS is_repeat_session,
           MAX(CASE WHEN event_type = 'accept_all' THEN 1 ELSE 0 END) AS did_accept,
           MAX(CASE WHEN event_type = 'reject_all' THEN 1 ELSE 0 END) AS did_reject,
           MAX(CASE WHEN event_type = 'save_custom' THEN 1 ELSE 0 END) AS did_custom,
           MIN(CASE
             WHEN event_type IN ('accept_all', 'reject_all', 'save_custom')
             THEN decision_ms
           END) AS decision_ms
         FROM cookie_events
         GROUP BY variant, session_id
       )
       SELECT
         variant,
         SUM(CASE WHEN is_repeat_session = 0 THEN 1 ELSE 0 END) AS total_sessions,
         SUM(CASE WHEN is_repeat_session = 1 THEN 1 ELSE 0 END) AS repeat_sessions,
         SUM(CASE WHEN is_repeat_session = 0 THEN did_accept ELSE 0 END) AS accept_count,
         SUM(CASE WHEN is_repeat_session = 0 THEN did_reject ELSE 0 END) AS reject_count,
         SUM(CASE WHEN is_repeat_session = 0 THEN did_custom ELSE 0 END) AS custom_count,
         SUM(CASE WHEN is_repeat_session = 0 AND did_accept = 0 AND did_reject = 0 AND did_custom = 0 THEN 1 ELSE 0 END) AS bounce_count,
         ROUND(AVG(CASE WHEN is_repeat_session = 0 THEN decision_ms ELSE NULL END), 2) AS avg_decision_ms
       FROM session_summary
       GROUP BY variant
       ORDER BY variant ASC`
    ).all<VariantSummaryRow>();

    const byVariant = new Map<Variant, VariantSummaryRow>();
    for (const row of results ?? []) {
      byVariant.set(row.variant, row);
    }

    const summary = ALL_VARIANTS.map((variant) => {
      const row = byVariant.get(variant);
      return {
        variant,
        total_sessions: Number(row?.total_sessions ?? 0),
        repeat_sessions: Number(row?.repeat_sessions ?? 0),
        accept_count: Number(row?.accept_count ?? 0),
        reject_count: Number(row?.reject_count ?? 0),
        custom_count: Number(row?.custom_count ?? 0),
        bounce_count: Number(row?.bounce_count ?? 0),
        avg_decision_ms:
          row?.avg_decision_ms !== null && row?.avg_decision_ms !== undefined
            ? Number(row.avg_decision_ms)
            : null,
      };
    });

    return new Response(
      JSON.stringify(
        {
          generated_at: new Date().toISOString(),
          deduplicated: true,
          variants: summary,
        },
        null,
        2
      ),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('Error exporting cookie events:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
};

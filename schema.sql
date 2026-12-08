CREATE TABLE IF NOT EXISTS cookie_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  variant TEXT NOT NULL CHECK (variant IN ('A', 'B', 'C')),
  event_type TEXT NOT NULL CHECK (
    event_type IN ('impression', 'accept_all', 'reject_all', 'save_custom', 'bounce')
  ),
  decision_ms INTEGER,
  device_type TEXT NOT NULL CHECK (device_type IN ('mobile', 'desktop')),
  visitor_hash TEXT,
  is_repeat INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_cookie_events_variant_event
  ON cookie_events (variant, event_type);

CREATE INDEX IF NOT EXISTS idx_cookie_events_session_id
  ON cookie_events (session_id);

CREATE INDEX IF NOT EXISTS idx_cookie_events_visitor_hash
  ON cookie_events (visitor_hash);

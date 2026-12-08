export interface Env {
  DB: D1Database;
  ADMIN_KEY?: string;
  HASH_SALT?: string;
}

export type Variant = 'A' | 'B' | 'C';

export type EventType =
  | 'impression'
  | 'accept_all'
  | 'reject_all'
  | 'save_custom'
  | 'bounce';

export type DeviceType = 'mobile' | 'desktop';

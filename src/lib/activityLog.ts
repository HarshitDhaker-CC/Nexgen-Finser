import type { AdminRole } from './supabaseAuth';

export type ActivityEventType =
  | 'admin_login_success'
  | 'admin_login_failed'
  | 'admin_logout'
  | 'mfa_enrolled'
  | 'mfa_verified'
  | 'mfa_unenrolled'
  | 'lead_status_updated'
  | 'lead_deleted'
  | 'newsletter_subscriber_deleted'
  | 'csv_exported'
  | 'security_config_changed';

export interface ActivityLogEntry {
  id: string;
  event_type: ActivityEventType | string;
  actor_id: string;
  actor_role: AdminRole | 'unknown' | string;
  target_type: string | null;
  target_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

function getSupabaseServerConfig() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return null;
  const headers: Record<string, string> = {
    apikey: key,
    'Content-Type': 'application/json',
  };
  if (!key.startsWith('sb_secret_')) {
    headers['Authorization'] = `Bearer ${key}`;
  }
  return { url, headers };
}

/**
 * Record an administrative security/audit event in public.activity_logs.
 * Never throws or blocks primary business operations if the migration is pending.
 */
export async function recordActivity(input: {
  eventType: ActivityEventType;
  actorId: string;
  actorRole?: AdminRole | 'unknown';
  targetType?: string;
  targetId?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return;

  try {
    const endpoint = new URL('/rest/v1/activity_logs', cfg.url);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: cfg.headers,
      body: JSON.stringify({
        event_type: input.eventType,
        actor_id: input.actorId,
        actor_role: input.actorRole ?? 'unknown',
        target_type: input.targetType ?? null,
        target_id: input.targetId ?? null,
        ip_address: input.ipAddress ?? null,
        metadata: input.metadata ?? {},
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok && res.status !== 404) {
      console.error(`[ActivityLog] Insert returned HTTP ${res.status}`);
    }
  } catch {
    console.error('[ActivityLog] Failed to record activity event');
  }
}

export async function getActivityLogs(options: {
  eventType?: string;
  actorRole?: string;
  page?: number;
  limit?: number;
}): Promise<{
  logs: ActivityLogEntry[];
  total: number;
  page: number;
  totalPages: number;
  migrationPending: boolean;
}> {
  const cfg = getSupabaseServerConfig();
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(100, Math.max(1, options.limit || 25));

  if (!cfg) {
    return { logs: [], total: 0, page: 1, totalPages: 1, migrationPending: false };
  }

  try {
    const endpoint = new URL('/rest/v1/activity_logs', cfg.url);
    const params = new URLSearchParams({
      order: 'created_at.desc',
      limit: String(limit),
      offset: String((page - 1) * limit),
    });
    if (options.eventType && options.eventType !== 'all') {
      params.set('event_type', `eq.${options.eventType}`);
    }
    if (options.actorRole && options.actorRole !== 'all') {
      params.set('actor_role', `eq.${options.actorRole}`);
    }
    endpoint.search = params.toString();

    const res = await fetch(endpoint, {
      headers: { ...cfg.headers, Prefer: 'count=exact' },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 404) {
      return { logs: [], total: 0, page: 1, totalPages: 1, migrationPending: true };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const contentRange = res.headers.get('content-range') || '';
    const totalMatch = contentRange.match(/\/(\d+)$/);
    const total = totalMatch ? parseInt(totalMatch[1], 10) : 0;
    const logs = (await res.json()) as ActivityLogEntry[];
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return { logs, total, page, totalPages, migrationPending: false };
  } catch {
    throw new Error('Activity logs storage is temporarily unavailable');
  }
}

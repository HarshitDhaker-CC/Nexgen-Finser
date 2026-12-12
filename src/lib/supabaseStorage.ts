import type { LeadEntry, LeadStatus, NewsletterEntry } from './serverStorage';

type LeadRow = {
  id: string;
  type: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: LeadStatus;
  created_at: string;
  updated_at: string | null;
};

type SubscriberRow = {
  email: string;
  name: string | null;
  subscribed_at: string;
};

type Table = 'leads' | 'newsletter_subscribers';

export function hasSupabaseConfiguration(): boolean {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return false;
  if (key.startsWith('sb_publishable_')) {
    console.error('[Security] SUPABASE_SECRET_KEY must not contain a publishable key.');
    return false;
  }
  return true;
}

async function request(table: Table, query: Record<string, string>, init: RequestInit = {}) {
  const projectUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!projectUrl || !secretKey) throw new Error('Supabase storage is not fully configured');

  const url = new URL('/rest/v1/' + table, projectUrl);
  url.search = new URLSearchParams(query).toString();
  const headers = new Headers(init.headers);
  headers.set('apikey', secretKey);
  // Supabase CLI projects can also use the legacy service_role JWT.
  if (!secretKey.startsWith('sb_secret_')) headers.set('Authorization', 'Bearer ' + secretKey);
  if (init.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(url, {
    ...init,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Supabase ' + table + ' request failed with status ' + response.status);
  return response;
}

async function readRows<T>(table: Table, order: string): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const response = await request(table, {
      order,
      limit: '500',
      offset: String(rows.length),
    });
    const page = (await response.json()) as T[];
    if (page.length === 0) return rows;
    rows.push(...page);
  }
}

export const supabaseStorage = {
  async getLeads(): Promise<LeadEntry[]> {
    const rows = await readRows<LeadRow>('leads', 'created_at.desc,id.desc');
    return rows.map(({ email, message, created_at, updated_at, ...row }) => ({
      ...row,
      email: email ?? undefined,
      message: message ?? undefined,
      createdAt: created_at,
      updatedAt: updated_at ?? undefined,
    }));
  },

  async addLead(lead: LeadEntry): Promise<void> {
    const { createdAt, updatedAt, ...data } = lead;
    await request('leads', {}, {
      method: 'POST',
      body: JSON.stringify({ ...data, created_at: createdAt, updated_at: updatedAt }),
    });
  },

  async updateLeadStatus(id: string, status: LeadStatus): Promise<boolean> {
    const response = await request('leads', { id: 'eq.' + id, select: 'id' }, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
    });
    return ((await response.json()) as { id: string }[]).length > 0;
  },

  async deleteLead(id: string): Promise<void> {
    await request('leads', { id: 'eq.' + id }, { method: 'DELETE' });
  },

  async getNewsletterSubscribers(): Promise<NewsletterEntry[]> {
    const rows = await readRows<SubscriberRow>('newsletter_subscribers', 'subscribed_at.desc,email.asc');
    return rows.map(({ email, name, subscribed_at }) => ({
      email,
      name: name ?? undefined,
      subscribedAt: subscribed_at,
    }));
  },

  async addNewsletterSubscriber(subscriber: NewsletterEntry): Promise<void> {
    await request('newsletter_subscribers', { on_conflict: 'email' }, {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates' },
      body: JSON.stringify({
        email: subscriber.email,
        name: subscriber.name,
        subscribed_at: subscriber.subscribedAt,
      }),
    });
  },

  async deleteNewsletterSubscriber(email: string): Promise<{ deleted: boolean; permissionDenied?: boolean }> {
    const projectUrl = process.env.SUPABASE_URL?.trim();
    const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
    if (!projectUrl || !secretKey) throw new Error('Supabase storage is not fully configured');

    const url = new URL('/rest/v1/newsletter_subscribers', projectUrl);
    url.search = new URLSearchParams({ email: 'eq.' + email.toLowerCase().trim(), select: 'email' }).toString();
    const headers = new Headers({
      apikey: secretKey,
      Prefer: 'return=representation',
    });
    if (!secretKey.startsWith('sb_secret_')) headers.set('Authorization', 'Bearer ' + secretKey);

    const response = await fetch(url, {
      method: 'DELETE',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 401 || response.status === 403) {
      return { deleted: false, permissionDenied: true };
    }
    if (!response.ok) {
      throw new Error('Supabase newsletter_subscribers delete failed with status ' + response.status);
    }
    const rows = (await response.json()) as { email: string }[];
    return { deleted: rows.length > 0 };
  },

  async checkConnection(): Promise<boolean> {
    try {
      await request('leads', { select: 'id', limit: '1' });
      return true;
    } catch {
      return false;
    }
  },
};

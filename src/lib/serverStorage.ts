import fs from 'fs';
import path from 'path';
import { randomUUID } from 'node:crypto';
import { supabaseStorage, hasSupabaseConfiguration } from './supabaseStorage';

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted';

export interface LeadEntry {
  id: string;
  type: string;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface NewsletterEntry {
  email: string;
  name?: string;
  subscribedAt: string;
}

// ─── Environment configuration ───────────────────────────────────────────────
const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;

function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
}

function assertNonProductionFallbackAllowed(context: string): void {
  if (isProductionRuntime()) {
    throw new Error(`[Storage] ${context}: Supabase is not configured in production.`);
  }
}

const DATA_DIR = path.join(process.cwd(), 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const NEWSLETTER_FILE = path.join(DATA_DIR, 'newsletter.json');

// ─── KV REST API Helpers (Vercel KV / Upstash Redis) ─────────────────────────
async function kvGet<T>(key: string): Promise<T | null> {
  if (!KV_URL || !KV_TOKEN) return null;
  try {
    const res = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${KV_TOKEN}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.result === null || data.result === undefined) return null;
    return typeof data.result === 'string' ? JSON.parse(data.result) : (data.result as T);
  } catch (err) {
    console.error(`[KV Error] get ${key}:`, err);
    return null;
  }
}

async function kvSet(key: string, value: unknown): Promise<boolean> {
  if (!KV_URL || !KV_TOKEN) return false;
  try {
    const serialized = JSON.stringify(value);
    const res = await fetch(`${KV_URL}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serialized),
    });
    return res.ok;
  } catch (err) {
    console.error(`[KV Error] set ${key}:`, err);
    return false;
  }
}

// ─── Local Filesystem Helpers ────────────────────────────────────────────────
function isFsAvailable(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const testFile = path.join(DATA_DIR, '.write_test');
    fs.writeFileSync(testFile, 'ok');
    fs.unlinkSync(testFile);
    return true;
  } catch {
    return false;
  }
}

function readLocalJson<T>(filePath: string): T[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as T[];
  } catch {
    return [];
  }
}

function writeLocalJson<T>(filePath: string, data: T[]): boolean {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`[Filesystem Error] Failed to write ${filePath}:`, err);
    return false;
  }
}

// ─── Public Leads Storage API ────────────────────────────────────────────────
export async function getLeads(): Promise<LeadEntry[]> {
  if (hasSupabaseConfiguration()) return supabaseStorage.getLeads();
  assertNonProductionFallbackAllowed('getLeads');

  if (KV_URL && KV_TOKEN) {
    const remote = await kvGet<LeadEntry[]>('nexgen_leads');
    if (remote) return remote;
  }
  return readLocalJson<LeadEntry>(LEADS_FILE);
}

export async function addLead(
  lead: Omit<LeadEntry, 'id' | 'status' | 'createdAt'>
): Promise<{ success: boolean; lead?: LeadEntry; error?: string; isConfigError?: boolean }> {
  const newLead: LeadEntry = {
    ...lead,
    id: `lead_${randomUUID()}`,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  if (hasSupabaseConfiguration()) {
    try {
      await supabaseStorage.addLead(newLead);
      return { success: true, lead: newLead };
    } catch {
      console.error('[Supabase] Could not save a lead.');
      return { success: false, error: 'Lead storage is temporarily unavailable.', isConfigError: true };
    }
  }

  if (isProductionRuntime()) {
    console.error('[Storage] Supabase is not configured in production.');
    return {
      success: false,
      error: 'Server lead storage is currently unavailable. Please contact us directly via WhatsApp or phone.',
      isConfigError: true,
    };
  }

  // 1. Try KV storage if configured
  if (KV_URL && KV_TOKEN) {
    const existing = (await kvGet<LeadEntry[]>('nexgen_leads')) || [];
    existing.unshift(newLead);
    const ok = await kvSet('nexgen_leads', existing);
    if (ok) {
      return { success: true, lead: newLead };
    }
    console.error('[Storage] KV storage failed to save lead.');
  }

  // 2. Try filesystem storage (local dev or persistent container)
  if (isFsAvailable()) {
    const existing = readLocalJson<LeadEntry>(LEADS_FILE);
    existing.unshift(newLead);
    const ok = writeLocalJson(LEADS_FILE, existing);
    if (ok) {
      return { success: true, lead: newLead };
    }
  }

  // 3. Neither KV nor writable filesystem is available (e.g. read-only Vercel serverless without KV env vars)
  return {
    success: false,
    error: 'Server lead storage is currently unconfigured. Please configure KV_REST_API_URL & KV_REST_API_TOKEN, or contact us directly via WhatsApp / phone.',
    isConfigError: true,
  };
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus
): Promise<{ success: boolean; error?: string }> {
  if (hasSupabaseConfiguration()) {
    try {
      const found = await supabaseStorage.updateLeadStatus(id, status);
      return found ? { success: true } : { success: false, error: 'Lead not found' };
    } catch {
      console.error('[Supabase] Could not update lead status.');
      return { success: false, error: 'Lead storage is temporarily unavailable.' };
    }
  }

  if (isProductionRuntime()) {
    return { success: false, error: 'Server lead storage is not configured in production.' };
  }

  if (KV_URL && KV_TOKEN) {
    const existing = (await kvGet<LeadEntry[]>('nexgen_leads')) || [];
    const idx = existing.findIndex((l) => l.id === id);
    if (idx === -1) return { success: false, error: 'Lead not found' };
    existing[idx] = { ...existing[idx], status, updatedAt: new Date().toISOString() };
    const ok = await kvSet('nexgen_leads', existing);
    return { success: ok, error: ok ? undefined : 'Failed to update remote KV store' };
  }

  const existing = readLocalJson<LeadEntry>(LEADS_FILE);
  const idx = existing.findIndex((l) => l.id === id);
  if (idx === -1) return { success: false, error: 'Lead not found' };
  existing[idx] = { ...existing[idx], status, updatedAt: new Date().toISOString() };
  const ok = writeLocalJson(LEADS_FILE, existing);
  return { success: ok, error: ok ? undefined : 'Failed to update local storage' };
}

export async function deleteLead(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (hasSupabaseConfiguration()) {
    try {
      await supabaseStorage.deleteLead(id);
      return { success: true };
    } catch {
      console.error('[Supabase] Could not delete a lead.');
      return { success: false, error: 'Lead storage is temporarily unavailable.' };
    }
  }

  if (isProductionRuntime()) {
    return { success: false, error: 'Server lead storage is not configured in production.' };
  }

  if (KV_URL && KV_TOKEN) {
    const existing = (await kvGet<LeadEntry[]>('nexgen_leads')) || [];
    const filtered = existing.filter((l) => l.id !== id);
    const ok = await kvSet('nexgen_leads', filtered);
    return { success: ok, error: ok ? undefined : 'Failed to update remote KV store' };
  }

  const existing = readLocalJson<LeadEntry>(LEADS_FILE);
  const filtered = existing.filter((l) => l.id !== id);
  const ok = writeLocalJson(LEADS_FILE, filtered);
  return { success: ok, error: ok ? undefined : 'Failed to delete from local storage' };
}

// ─── Public Newsletter Storage API ───────────────────────────────────────────
export async function getNewsletterSubscribers(): Promise<NewsletterEntry[]> {
  if (hasSupabaseConfiguration()) return supabaseStorage.getNewsletterSubscribers();
  assertNonProductionFallbackAllowed('getNewsletterSubscribers');

  if (KV_URL && KV_TOKEN) {
    const remote = await kvGet<NewsletterEntry[]>('nexgen_newsletter');
    if (remote) return remote;
  }
  return readLocalJson<NewsletterEntry>(NEWSLETTER_FILE);
}

export async function addNewsletterSubscriber(
  email: string,
  name?: string
): Promise<{ success: boolean; error?: string }> {
  const newSub: NewsletterEntry = {
    email: email.toLowerCase().trim(),
    name: name?.trim() || '',
    subscribedAt: new Date().toISOString(),
  };

  if (hasSupabaseConfiguration()) {
    try {
      await supabaseStorage.addNewsletterSubscriber(newSub);
      return { success: true };
    } catch {
      console.error('[Supabase] Could not save a newsletter subscription.');
      return { success: false, error: 'Newsletter storage is temporarily unavailable.' };
    }
  }

  if (isProductionRuntime()) {
    console.error('[Storage] Supabase is not configured in production.');
    return {
      success: false,
      error: 'Newsletter storage is currently unavailable.',
    };
  }

  if (KV_URL && KV_TOKEN) {
    const existing = (await kvGet<NewsletterEntry[]>('nexgen_newsletter')) || [];
    if (!existing.some((s) => s.email === newSub.email)) {
      existing.push(newSub);
      const ok = await kvSet('nexgen_newsletter', existing);
      if (!ok) return { success: false, error: 'Failed to record subscription to KV store' };
    }
    return { success: true };
  }

  if (isFsAvailable()) {
    const existing = readLocalJson<NewsletterEntry>(NEWSLETTER_FILE);
    if (!existing.some((s) => s.email === newSub.email)) {
      existing.push(newSub);
      const ok = writeLocalJson(NEWSLETTER_FILE, existing);
      if (!ok) return { success: false, error: 'Failed to save subscription to filesystem' };
    }
    return { success: true };
  }

  return {
    success: false,
    error: 'Newsletter storage is not configured on this server. Please set KV_REST_API_URL.',
  };
}

export async function deleteNewsletterSubscriber(
  email: string
): Promise<{ success: boolean; error?: string; status?: number }> {
  const normalized = email.toLowerCase().trim();
  if (!normalized) return { success: false, error: 'Email is required', status: 400 };

  if (hasSupabaseConfiguration()) {
    try {
      const res = await supabaseStorage.deleteNewsletterSubscriber(normalized);
      if (res.permissionDenied) {
        return {
          success: false,
          error: 'Database DELETE permission on newsletter_subscribers is not granted yet. Apply migration 202612120001_grant_newsletter_delete.sql.',
          status: 403,
        };
      }
      if (!res.deleted) {
        return { success: false, error: 'Subscriber not found', status: 404 };
      }
      return { success: true };
    } catch {
      console.error('[Supabase] Could not delete newsletter subscriber.');
      return { success: false, error: 'Newsletter storage is temporarily unavailable.', status: 503 };
    }
  }

  if (isProductionRuntime()) {
    return { success: false, error: 'Newsletter storage is not configured in production.', status: 503 };
  }

  if (KV_URL && KV_TOKEN) {
    const existing = (await kvGet<NewsletterEntry[]>('nexgen_newsletter')) || [];
    const filtered = existing.filter((s) => s.email.toLowerCase().trim() !== normalized);
    if (filtered.length === existing.length) return { success: false, error: 'Subscriber not found', status: 404 };
    const ok = await kvSet('nexgen_newsletter', filtered);
    return { success: ok, error: ok ? undefined : 'Failed to update KV store', status: ok ? 200 : 500 };
  }

  const existing = readLocalJson<NewsletterEntry>(NEWSLETTER_FILE);
  const filtered = existing.filter((s) => s.email.toLowerCase().trim() !== normalized);
  if (filtered.length === existing.length) return { success: false, error: 'Subscriber not found', status: 404 };
  const ok = writeLocalJson(NEWSLETTER_FILE, filtered);
  return { success: ok, error: ok ? undefined : 'Failed to update local storage', status: ok ? 200 : 500 };
}

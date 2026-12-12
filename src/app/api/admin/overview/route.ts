import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/adminAuth';
import { getLeads, getNewsletterSubscribers } from '@/lib/serverStorage';

export const runtime = 'nodejs';

function toDateKey(iso: string): string {
  return iso.slice(0, 10);
}

export async function GET(request: NextRequest) {
  const authError = await requireAdminAuth();
  if (authError) return authError;

  try {
    const [leads, subscribers] = await Promise.all([
      getLeads(),
      getNewsletterSubscribers(),
    ]);

    const range = new URL(request.url).searchParams.get('range') || '30d';
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthPrefix = todayKey.slice(0, 7);

    let cutoffMs = 0;
    if (range === '7d') cutoffMs = now.getTime() - 7 * 86_400_000;
    else if (range === '30d') cutoffMs = now.getTime() - 30 * 86_400_000;
    else if (range === '90d') cutoffMs = now.getTime() - 90 * 86_400_000;

    const scopedLeads =
      cutoffMs > 0
        ? leads.filter((l) => new Date(l.createdAt).getTime() >= cutoffMs)
        : leads;

    const scopedSubs =
      cutoffMs > 0
        ? subscribers.filter((s) => new Date(s.subscribedAt).getTime() >= cutoffMs)
        : subscribers;

    const statusCounts = {
      new: 0,
      contacted: 0,
      qualified: 0,
      converted: 0,
    };
    const typeCounts: Record<string, number> = {
      callback: 0,
      portfolio_review: 0,
      health_check: 0,
    };

    let todayCount = 0;
    let monthCount = 0;

    for (const lead of leads) {
      if (lead.status in statusCounts) {
        statusCounts[lead.status]++;
      }
      typeCounts[lead.type] = (typeCounts[lead.type] || 0) + 1;
      if (lead.createdAt.startsWith(todayKey)) todayCount++;
      if (lead.createdAt.startsWith(monthPrefix)) monthCount++;
    }

    // Build daily timeline for scoped leads & subscribers
    const timelineMap = new Map<string, { date: string; enquiries: number; subscribers: number }>();
    for (const l of scopedLeads) {
      const k = toDateKey(l.createdAt);
      const entry = timelineMap.get(k) || { date: k, enquiries: 0, subscribers: 0 };
      entry.enquiries += 1;
      timelineMap.set(k, entry);
    }
    for (const s of scopedSubs) {
      const k = toDateKey(s.subscribedAt);
      const entry = timelineMap.get(k) || { date: k, enquiries: 0, subscribers: 0 };
      entry.subscribers += 1;
      timelineMap.set(k, entry);
    }

    const timeline = Array.from(timelineMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    const recentLeads = [...leads]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    return Response.json(
      {
        metrics: {
          totalLeads: leads.length,
          newLeads: statusCounts.new,
          contactedLeads: statusCounts.contacted,
          qualifiedLeads: statusCounts.qualified,
          convertedLeads: statusCounts.converted,
          totalSubscribers: subscribers.length,
          todayCount,
          monthCount,
        },
        statusDistribution: [
          { name: 'New', key: 'new', value: statusCounts.new },
          { name: 'Contacted', key: 'contacted', value: statusCounts.contacted },
          { name: 'Qualified', key: 'qualified', value: statusCounts.qualified },
          { name: 'Converted', key: 'converted', value: statusCounts.converted },
        ],
        serviceDistribution: [
          { name: 'Callback', key: 'callback', value: typeCounts.callback || 0 },
          { name: 'Portfolio Review', key: 'portfolio_review', value: typeCounts.portfolio_review || 0 },
          { name: 'Goal Assessment', key: 'health_check', value: typeCounts.health_check || 0 },
        ],
        timeline,
        recentLeads,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    console.error('[Overview] Failed to load admin overview.');
    return Response.json({ error: 'Database storage is temporarily unavailable.' }, { status: 503 });
  }
}

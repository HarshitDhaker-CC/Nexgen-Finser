import { describe, it, expect } from 'vitest';
import {
  addLead,
  getLeads,
  updateLeadStatus,
  deleteLead,
  addNewsletterSubscriber,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
} from '../serverStorage';

describe('Server Storage Module', () => {
  const testPhone = '9999988888';
  const testEmail = `test_${Date.now()}@nexgenfinser.example.com`;

  it('successfully persists and retrieves a lead entry', async () => {
    const saveRes = await addLead({
      name: 'QA Test Investor',
      phone: testPhone,
      email: testEmail,
      type: 'callback',
      message: 'Automated verification test',
    });

    expect(saveRes.success).toBe(true);
    expect(saveRes.lead).toBeDefined();
    expect(saveRes.lead?.name).toBe('QA Test Investor');
    expect(saveRes.lead?.status).toBe('new');

    const allLeads = await getLeads();
    const found = allLeads.find((l) => l.id === saveRes.lead?.id);
    expect(found).toBeDefined();
    expect(found?.phone).toBe(testPhone);

    // Clean up
    if (saveRes.lead?.id) {
      await deleteLead(saveRes.lead.id);
    }
  });

  it('updates lead status correctly', async () => {
    const saveRes = await addLead({
      name: 'Status Test Lead',
      phone: '8888877777',
      type: 'portfolio_review',
    });

    expect(saveRes.success).toBe(true);
    const leadId = saveRes.lead!.id;

    const updateRes = await updateLeadStatus(leadId, 'contacted');
    expect(updateRes.success).toBe(true);

    const allLeads = await getLeads();
    const updated = allLeads.find((l) => l.id === leadId);
    expect(updated?.status).toBe('contacted');
    expect(updated?.updatedAt).toBeDefined();

    // Clean up
    await deleteLead(leadId);
  });

  it('deletes lead correctly', async () => {
    const saveRes = await addLead({
      name: 'Delete Test Lead',
      phone: '7777766666',
      type: 'health_check',
    });

    const leadId = saveRes.lead!.id;
    const deleteRes = await deleteLead(leadId);
    expect(deleteRes.success).toBe(true);

    const allLeads = await getLeads();
    expect(allLeads.some((l) => l.id === leadId)).toBe(false);
  });

  it('saves and deduplicates newsletter subscribers', async () => {
    const subscriberEmail = `newsletter_${Date.now()}@example.com`;

    const sub1 = await addNewsletterSubscriber(subscriberEmail, 'Subscriber One');
    expect(sub1.success).toBe(true);

    // Duplicate subscription should succeed without creating duplicates
    const sub2 = await addNewsletterSubscriber(subscriberEmail, 'Duplicate');
    expect(sub2.success).toBe(true);

    const subscribers = await getNewsletterSubscribers();
    const count = subscribers.filter((s) => s.email.toLowerCase() === subscriberEmail.toLowerCase()).length;
    expect(count).toBe(1);

    const delRes = await deleteNewsletterSubscriber(subscriberEmail);
    expect(delRes.success).toBe(true);
    const afterDel = await getNewsletterSubscribers();
    expect(afterDel.some((s) => s.email.toLowerCase() === subscriberEmail.toLowerCase())).toBe(false);
  });

  it('fails securely in production when Supabase is missing or partially configured', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevUrl = process.env.SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SECRET_KEY;

    try {
      (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
      process.env.SUPABASE_URL = 'https://example.supabase.co';
      delete process.env.SUPABASE_SECRET_KEY;

      const { hasSupabaseConfiguration } = await import('../supabaseStorage');
      expect(hasSupabaseConfiguration()).toBe(false);

      const addRes = await addLead({
        name: 'Prod Guard Test',
        phone: '9999911111',
        type: 'callback',
      });
      expect(addRes.success).toBe(false);
      expect(addRes.isConfigError).toBe(true);

      await expect(getLeads()).rejects.toThrow(/Supabase is not configured in production/i);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
      if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
      else delete process.env.SUPABASE_URL;
      if (prevKey !== undefined) process.env.SUPABASE_SECRET_KEY = prevKey;
      else delete process.env.SUPABASE_SECRET_KEY;
    }
  });
});

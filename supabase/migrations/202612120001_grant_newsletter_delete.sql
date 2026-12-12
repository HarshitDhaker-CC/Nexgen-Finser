-- Migration: Grant DELETE permission on public.newsletter_subscribers to service_role
-- Purpose: Enables authorized administrators to delete newsletter subscribers via /api/newsletter.
-- Preserves all existing records and RLS protections (anon/authenticated remain revoked).
-- Rollback: revoke delete on public.newsletter_subscribers from service_role;

begin;

grant delete on public.newsletter_subscribers to service_role;

commit;

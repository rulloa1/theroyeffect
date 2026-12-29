-- The copy into the new Supabase project kept row-level security and its policies
-- but dropped the table permissions, so nothing could be read or saved. These are
-- the permissions the earlier migrations set, in one place. Safe to run again.

-- Every policy checks private.has_role, so signed-in users must reach the schema.
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;
revoke all on function private.has_role(uuid, public.app_role) from public, anon;
grant execute on function private.has_role(uuid, public.app_role) to authenticated, service_role;
revoke all on function public.update_updated_at_column() from public, anon, authenticated;

-- The website's server.
grant all on
  public.automation_jobs, public.chat_conversations, public.chat_messages,
  public.client_milestones, public.client_projects, public.contact_inquiries,
  public.followup_drafts, public.onboarding_runs, public.orders, public.profiles,
  public.project_briefs, public.project_proposals, public.prospects,
  public.retainer_subscriptions, public.showcase_projects, public.subscription_invoices,
  public.user_roles, public.voice_agent_logs, public.voice_audit_requests,
  public.voice_bookings, public.voice_call_records, public.voice_followups,
  public.voice_leads
to service_role;

-- Signed-in users. Policies still decide which rows each person gets.
grant select on
  public.client_milestones, public.client_projects, public.orders, public.project_briefs,
  public.retainer_subscriptions, public.subscription_invoices, public.user_roles,
  public.voice_agent_logs
to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, update on public.automation_jobs to authenticated;
grant select, insert, update, delete on
  public.chat_conversations, public.chat_messages, public.contact_inquiries,
  public.followup_drafts, public.onboarding_runs, public.project_proposals,
  public.prospects, public.showcase_projects, public.voice_audit_requests,
  public.voice_bookings, public.voice_call_records, public.voice_followups,
  public.voice_leads
to authenticated;

-- Visitors: published showcase projects only.
grant select on public.showcase_projects to anon;

-- These tables were made outside this folder. Their policies are admin only, apart
-- from clients reading the approvals on their own projects.
do $$
declare
  t text;
begin
  foreach t in array array['cold_calls', 'project_approvals', 'redesign_runs'] loop
    if to_regclass('public.' || t) is not null then
      execute format('grant all on public.%I to service_role', t);
      execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end
$$;

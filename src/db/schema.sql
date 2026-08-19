-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid primary key references auth.users(id),
  full_name text,
  email text,
  phone text,
  role text,
  agency_id uuid,
  avatar_url text,
  status text default 'active',
  created_at timestamp default now()
);

-- 2. Agencies Table
CREATE TABLE IF NOT EXISTS agencies (
  id uuid primary key default gen_random_uuid(),
  agency_name text,
  owner_id uuid references profiles(id),
  website_url text,
  support_email text,
  support_phone text,
  plan text,
  status text default 'active',
  created_at timestamp default now()
);

-- 3. Payments and Subscription Tables
CREATE TABLE IF NOT EXISTS payment_orders (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id),
  razorpay_order_id text,
  amount numeric,
  currency text default 'INR',
  status text default 'created',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id),
  user_id uuid references profiles(id),
  plan_id uuid,
  razorpay_subscription_id text,
  status text default 'active',
  renewal_date date,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS onboarding_status (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  agency_id uuid references agencies(id),
  role text,
  completed_steps jsonb,
  current_step text,
  onboarding_completed boolean default false,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS demo_settings (
  id uuid primary key default gen_random_uuid(),
  demo_mode boolean default false,
  demo_data_created boolean default false,
  created_by uuid references profiles(id),
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS invitations (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id),
  invited_by uuid references profiles(id),
  invitee_email text,
  invitee_name text,
  role text,
  access_level text,
  status text default 'pending',
  invite_token text,
  expires_at timestamp,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  business_name text,
  website_url text,
  email text,
  phone text,
  interested_plan text,
  message text,
  status text default 'new',
  created_at timestamp default now()
);

-- Phase 1 Website Audit Tables
CREATE TABLE IF NOT EXISTS website_projects (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id),
  name text not null,
  website_url text not null,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_scans (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references website_projects(id) on delete cascade,
  overall_score integer default 0,
  seo_score integer default 0,
  speed_score integer default 0,
  mobile_score integer default 0,
  accessibility_score integer default 0,
  conversion_score integer default 0,
  scanned_pages integer default 0,
  total_pages integer default 0,
  error_message text,
  result_summary text,
  status text default 'pending',
  completed_at timestamp,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_pages (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references website_scans(id) on delete cascade,
  page_url text not null,
  page_name text,
  status_code integer,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_issues (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references website_scans(id) on delete cascade,
  page_id uuid,
  severity text not null,
  category text not null,
  message text not null,
  details text,
  fix_suggestion text,
  status text default 'open',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_metrics (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references website_scans(id) on delete cascade,
  metric_name text not null,
  metric_value text not null,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_change_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references website_projects(id) on delete cascade,
  action text not null,
  details text,
  created_at timestamp default now()
);

-- Consolidated Production Readiness Tables
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  action text not null,
  details text,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS api_connections (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  project_id uuid,
  provider text,
  provider_name text,
  credentials jsonb,
  config jsonb,
  status text default 'connected',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS automations (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  name text not null,
  website_url text not null,
  type text not null,
  frequency text not null,
  next_run timestamp,
  status text default 'Scheduled',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS clients (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  name text not null,
  business text,
  website text,
  email text,
  phone text,
  notes text,
  plan text,
  status text default 'Active',
  seo_score integer,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS competitors (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  own_website text not null,
  competitor_website text not null,
  analysis_summary jsonb,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS email_settings (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  from_name text,
  from_email text,
  smtp_host text,
  smtp_port integer,
  smtp_user text,
  smtp_pass text,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS invoices (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  client_id uuid references clients(id) on delete cascade,
  amount numeric not null,
  currency text default 'INR',
  status text default 'unpaid',
  pdf_url text,
  issued_at timestamp,
  due_at timestamp,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS keywords (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  project_id uuid references website_projects(id) on delete cascade,
  keyword text not null,
  search_volume integer,
  difficulty integer,
  intent text,
  rank integer,
  target_url text,
  is_estimated boolean default false,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS marketplace_addons (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  addon_name text not null,
  price text,
  status text default 'active',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean default false,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS projects (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  name text not null,
  website_url text not null,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS seo_reports (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  client_id uuid references clients(id) on delete cascade,
  project_id uuid references website_projects(id) on delete cascade,
  scan_id uuid references website_scans(id) on delete cascade,
  report_name text not null,
  status text default 'completed',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS seo_scans (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  project_id uuid references website_projects(id) on delete cascade,
  status text,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  subject text not null,
  message text,
  status text default 'open',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS team_members (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text,
  access_level text,
  status text default 'active',
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS website_optimizer_access (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS websites (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  url text not null,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS white_label_settings (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  brand_name text,
  support_phone text,
  primary_color text,
  secondary_color text,
  accent_color text,
  bg_color text,
  card_color text,
  created_at timestamp default now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references agencies(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  amount numeric,
  status text default 'paid',
  paid_at timestamp,
  created_at timestamp default now()
);

-- Enable RLS for all newly created tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_change_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_optimizer_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE white_label_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies with safety checks
DO $$
BEGIN
    -- profiles
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can view own profile') THEN
        CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can update own profile') THEN
        CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
    END IF;

    -- website_projects
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'website_projects' AND policyname = 'Agency context check') THEN
        CREATE POLICY "Agency context check" ON website_projects FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;

    -- website_scans
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'website_scans' AND policyname = 'Scans view policy') THEN
        CREATE POLICY "Scans view policy" ON website_scans FOR ALL USING (
            project_id IN (SELECT id FROM website_projects WHERE agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid()))
        );
    END IF;

    -- automations
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'automations' AND policyname = 'Automations access policy') THEN
        CREATE POLICY "Automations access policy" ON automations FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;

    -- clients
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'clients' AND policyname = 'Clients access policy') THEN
        CREATE POLICY "Clients access policy" ON clients FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;

    -- keywords
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'keywords' AND policyname = 'Keywords access policy') THEN
        CREATE POLICY "Keywords access policy" ON keywords FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;

    -- seo_reports
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'seo_reports' AND policyname = 'Reports access policy') THEN
        CREATE POLICY "Reports access policy" ON seo_reports FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;

    -- white_label_settings
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'white_label_settings' AND policyname = 'White label settings policy') THEN
        CREATE POLICY "White label settings policy" ON white_label_settings FOR ALL USING (
            agency_id IN (SELECT agency_id FROM profiles WHERE id = auth.uid())
        );
    END IF;
END
$$;

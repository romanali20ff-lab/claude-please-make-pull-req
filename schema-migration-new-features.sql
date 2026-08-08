-- Supplemental migration for new features (themes, music player, notifications, custom domains, analytics)
-- Run this AFTER the main schema.sql in the Supabase SQL editor. Safe to re-run.

-- ─────────────────────────────────────────────────────────────────────────
-- 1. Profile table additions for new features
-- ─────────────────────────────────────────────────────────────────────────
alter table profiles add column if not exists custom_domain text unique;
alter table profiles add column if not exists custom_domain_verified boolean not null default false;
alter table profiles add column if not exists music_lyrics text;
alter table profiles add column if not exists discord_invite_url text;
alter table profiles add column if not exists custom_css text;
alter table profiles add column if not exists referral_code text unique;

-- Backfill referral codes for existing rows
update profiles set referral_code = lower(substr(replace(id::text, '-', ''), 1, 8))
where referral_code is null;

create index if not exists profiles_custom_domain_idx on profiles (custom_domain) where custom_domain is not null;
create index if not exists profiles_referral_code_idx on profiles (referral_code) where referral_code is not null;

-- ─────────────────────────────────────────────────────────────────────────
-- 2. Notifications table — stores in-app notifications for users
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('info','success','warning','error','badge','guestbook','friend','billing')),
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_profile_idx on notifications (profile_id, created_at desc);

alter table notifications enable row level security;

drop policy if exists "Users read their own notifications" on notifications;
create policy "Users read their own notifications"
  on notifications for select
  using (auth.uid() = profile_id);

drop policy if exists "Users mark notifications as read" on notifications;
create policy "Users mark notifications as read"
  on notifications for update
  using (auth.uid() = profile_id);

drop policy if exists "System can create notifications" on notifications;
create policy "System can create notifications"
  on notifications for insert
  with check (true);

-- ─────────────────────────────────────────────────────────────────────────
-- 3. Gallery table (if not already present from main schema)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists profile_gallery (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  image_url text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists profile_gallery_profile_idx on profile_gallery (profile_id, position);

alter table profile_gallery enable row level security;

drop policy if exists "Profile gallery is publicly readable" on profile_gallery;
create policy "Profile gallery is publicly readable"
  on profile_gallery for select
  using (true);

drop policy if exists "Owners manage their gallery" on profile_gallery;
create policy "Owners manage their gallery"
  on profile_gallery for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 4. Gallery storage bucket
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('gallery', 'gallery', true, 10485760, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do nothing;

drop policy if exists "Public read gallery" on storage.objects;
create policy "Public read gallery"
  on storage.objects for select
  using (bucket_id = 'gallery');

drop policy if exists "Users upload own gallery images" on storage.objects;
create policy "Users upload own gallery images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete own gallery images" on storage.objects;
create policy "Users delete own gallery images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'gallery' and (storage.foldername(name))[1] = auth.uid()::text);

-- ─────────────────────────────────────────────────────────────────────────
-- 5. Referrals table
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references profiles(id) on delete cascade,
  referred_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (referred_id)
);

create index if not exists referrals_referrer_idx on referrals (referrer_id);

alter table referrals enable row level security;

drop policy if exists "Referral counts are publicly readable" on referrals;
create policy "Referral counts are publicly readable"
  on referrals for select
  using (true);

drop policy if exists "A signed-in user can record their own referral" on referrals;
create policy "A signed-in user can record their own referral"
  on referrals for insert
  with check (auth.uid() = referred_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 6. Allow glitch username style
-- ─────────────────────────────────────────────────────────────────────────
alter table profiles drop constraint if exists profiles_username_style_check;
alter table profiles add constraint profiles_username_style_check
  check (username_style in ('plain','gradient','glow','rainbow','glitch'));

-- ─────────────────────────────────────────────────────────────────────────
-- 7. Self-serve badge marketplace (Pro users can equip verified/premium)
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "Pro users can equip self-serve badges" on profile_badges;
create policy "Pro users can equip self-serve badges"
  on profile_badges for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and badge_id in (select id from badges where slug in ('verified', 'premium'))
    and exists (select 1 from profiles p where p.id = auth.uid() and p.plan = 'pro')
  );

drop policy if exists "Users can unequip self-serve badges" on profile_badges;
create policy "Users can unequip self-serve badges"
  on profile_badges for delete
  to authenticated
  using (
    auth.uid() = profile_id
    and badge_id in (select id from badges where slug in ('verified', 'premium'))
  );

-- ─────────────────────────────────────────────────────────────────────────
-- 8. Function: get analytics (90-day view with ISO dates)
-- ─────────────────────────────────────────────────────────────────────────
create or replace function get_profile_analytics(p_profile_id uuid)
returns jsonb
language plpgsql
security definer
as $$
declare
  result jsonb;
begin
  if auth.uid() <> p_profile_id then
    raise exception 'not authorized';
  end if;

  select jsonb_build_object(
    'total_views', (select count(*) from profile_views where profile_id = p_profile_id),
    'unique_visitors', (select count(distinct visitor_hash) from profile_views where profile_id = p_profile_id and visitor_hash is not null),
    'total_clicks', (select count(*) from link_clicks where profile_id = p_profile_id),
    'top_countries', coalesce((
      select jsonb_agg(jsonb_build_object('country', country, 'count', c))
      from (
        select country, count(*) c from profile_views
        where profile_id = p_profile_id and country is not null
        group by country order by c desc limit 5
      ) t
    ), '[]'::jsonb),
    'top_referrers', coalesce((
      select jsonb_agg(jsonb_build_object('referrer', referrer, 'count', c))
      from (
        select coalesce(nullif(referrer, ''), 'Direct') referrer, count(*) c from profile_views
        where profile_id = p_profile_id
        group by 1 order by c desc limit 5
      ) t
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', device, 'count', c))
      from (
        select device, count(*) c from profile_views
        where profile_id = p_profile_id and device is not null
        group by device order by c desc limit 5
      ) t
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(jsonb_build_object('browser', browser, 'count', c))
      from (
        select browser, count(*) c from profile_views
        where profile_id = p_profile_id and browser is not null
        group by browser order by c desc limit 5
      ) t
    ), '[]'::jsonb),
    'views_by_day', coalesce((
      select jsonb_agg(jsonb_build_object('date', d, 'views', v) order by d)
      from (
        select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') d, count(*) v
        from profile_views
        where profile_id = p_profile_id and created_at > now() - interval '90 days'
        group by 1
      ) t
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

grant execute on function get_profile_analytics(uuid) to authenticated;

-- 6. Onboarding flow: track whether a user has completed the first-run
-- onboarding wizard (set display name, see who invited them, optional
-- Pro upsell). New rows default to false so existing users are not forced
-- through onboarding retroactively — backfill sets it true for everyone
-- who already exists.
alter table profiles add column if not exists onboarding_completed boolean not null default false;
update profiles set onboarding_completed = true where created_at < now();

-- ─────────────────────────────────────────────────────────────────────────
-- 7. Avatar / banner / music storage buckets (used by the Edit Profile
--    page's uploaders — src/pages/dashboard/EditProfile.tsx)
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 10485760, array['image/png','image/jpeg','image/webp','image/gif']),
  ('banners', 'banners', true, 26214400, array['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm']),
  ('music', 'music', true, 15728640, array['audio/mpeg','audio/mp3','audio/wav','audio/ogg','audio/x-m4a','audio/aac','audio/mp4'])
on conflict (id) do nothing;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Public read banners" on storage.objects;
create policy "Public read banners" on storage.objects for select using (bucket_id = 'banners');
drop policy if exists "Users upload own banner" on storage.objects;
create policy "Users upload own banner" on storage.objects for insert to authenticated
  with check (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own banner" on storage.objects;
create policy "Users delete own banner" on storage.objects for delete to authenticated
  using (bucket_id = 'banners' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Public read music" on storage.objects;
create policy "Public read music" on storage.objects for select using (bucket_id = 'music');
drop policy if exists "Users upload own music" on storage.objects;
create policy "Users upload own music" on storage.objects for insert to authenticated
  with check (bucket_id = 'music' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own music" on storage.objects;
create policy "Users delete own music" on storage.objects for delete to authenticated
  using (bucket_id = 'music' and (storage.foldername(name))[1] = auth.uid()::text);

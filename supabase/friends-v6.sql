-- English Studio: private friend requests and direct duel invitations.
-- Apply in the existing project's Supabase SQL Editor as database owner.
-- Idempotent; does not delete profiles, progress or authentication accounts.
begin;
create schema if not exists studio_private;
revoke all on schema studio_private from public,anon,authenticated;
grant usage on schema studio_private to authenticated;
create table if not exists public.studio_friend_codes (
 user_id uuid primary key references auth.users(id) on delete cascade,
 code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,16)),
 created_at timestamptz not null default now()
);
create table if not exists public.studio_friendships (
 id uuid primary key default gen_random_uuid(),
 requester uuid not null references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','accepted')),
 created_at timestamptz not null default now(),
 check(requester<>recipient)
);
create unique index if not exists studio_friend_pair on public.studio_friendships(least(requester,recipient),greatest(requester,recipient));
create index if not exists studio_friend_recipient on public.studio_friendships(recipient);
create index if not exists studio_friend_requester on public.studio_friendships(requester);
create table if not exists public.studio_duel_invites (
 id uuid primary key default gen_random_uuid(),
 friendship_id uuid not null references public.studio_friendships(id) on delete cascade,
 sender uuid not null references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 room text not null check(room ~ '^[A-Z]{4}$'),
 status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '3 minutes',
 check(sender<>recipient)
);
create index if not exists studio_duel_recipient on public.studio_duel_invites(recipient,status,expires_at);
create index if not exists studio_duel_sender on public.studio_duel_invites(sender,status);
-- All friend data is accessible only through the strict RPCs below; even authenticated
-- clients cannot list/search/read another user's friends or invite codes.
alter table public.studio_friend_codes enable row level security;
alter table public.studio_friendships enable row level security;
alter table public.studio_duel_invites enable row level security;
revoke all on public.studio_friend_codes,public.studio_friendships,public.studio_duel_invites from public,anon,authenticated;
-- Retire the old public profile leaderboard while preserving owner profile synchronization.
alter table public.profiles enable row level security;
revoke select on public.profiles from public,anon;
grant select on public.profiles to authenticated;
drop policy if exists "siralamayi herkes gorur" on public.profiles;
drop policy if exists studio_profile_owner_guard on public.profiles;
create policy studio_profile_owner_guard on public.profiles as restrictive for select to authenticated using (auth.uid()=id);
drop policy if exists studio_profile_owner_read on public.profiles;
create policy studio_profile_owner_read on public.profiles for select to authenticated using(auth.uid()=id);

create or replace function studio_private.studio_friend_panel() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid(); c text; friends jsonb; invites jsonb;
begin
 if u is null then raise exception 'Authentication required'; end if;
 insert into public.studio_friend_codes(user_id) values(u) on conflict(user_id) do nothing;
 select code into c from public.studio_friend_codes where user_id=u;
 select coalesce(jsonb_agg(jsonb_build_object('id',f.id,'status',f.status,'incoming',f.recipient=u,
    'name',coalesce(p.name,'Arkadaş'),'avatar',coalesce(p.avatar,'🙂')) order by f.created_at desc),'[]'::jsonb)
 into friends from public.studio_friendships f
 left join public.profiles p on p.id=case when f.requester=u then f.recipient else f.requester end
 where f.requester=u or f.recipient=u;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'name',coalesce(p.name,'Arkadaş'),'avatar',coalesce(p.avatar,'🙂'),'expires_at',d.expires_at) order by d.created_at desc),'[]'::jsonb)
 into invites from public.studio_duel_invites d
 join public.studio_friendships f on f.id=d.friendship_id and f.status='accepted'
 left join public.profiles p on p.id=d.sender
 where d.recipient=u and d.status='pending' and d.expires_at>now();
 return jsonb_build_object('code',c,'friends',friends,'invites',invites);
end $$;

create or replace function studio_private.studio_friend_request(p_code text) returns void
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid(); other uuid;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_code is null or p_code !~ '^[0-9A-F]{16}$' then raise exception 'Kod geçersiz'; end if;
 select user_id into other from public.studio_friend_codes where code=p_code;
 if other is null or other=u then raise exception 'Geçerli bir arkadaş kodu gir'; end if;
 if (select count(*) from public.studio_friendships where requester=u and status='pending')>=30 then raise exception 'Çok fazla bekleyen istek var'; end if;
 insert into public.studio_friendships(requester,recipient) values(u,other) on conflict do nothing;
end $$;

create or replace function studio_private.studio_friend_reply(p_id uuid,p_accept boolean) returns void
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_accept then update public.studio_friendships set status='accepted' where id=p_id and recipient=u and status='pending';
 else delete from public.studio_friendships where id=p_id and recipient=u and status='pending'; end if;
 if not found then raise exception 'İstek artık mevcut değil'; end if;
end $$;

create or replace function studio_private.studio_friend_remove(p_id uuid) returns void
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Authentication required'; end if;
 delete from public.studio_friendships where id=p_id and (requester=u or recipient=u);
 if not found then raise exception 'Arkadaşlık mevcut değil'; end if;
end $$;

create or replace function studio_private.studio_duel_invite(p_friendship uuid,p_room text) returns uuid
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid(); other uuid; invite_id uuid;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_room is null or p_room !~ '^[A-Z]{4}$' then raise exception 'Oda kodu geçersiz'; end if;
 select case when requester=u then recipient else requester end into other from public.studio_friendships
 where id=p_friendship and status='accepted' and (requester=u or recipient=u) for update;
 if other is null then raise exception 'Yalnızca arkadaşlarına davet gönderebilirsin'; end if;
 update public.studio_duel_invites set status='cancelled' where sender=u and status='pending';
 insert into public.studio_duel_invites(friendship_id,sender,recipient,room) values(p_friendship,u,other,p_room) returning id into invite_id;
 return invite_id;
end $$;

create or replace function studio_private.studio_duel_reply(p_id uuid,p_accept boolean) returns text
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=auth.uid(); c text;
begin
 if u is null then raise exception 'Authentication required'; end if;
 update public.studio_duel_invites d set status=case when p_accept then 'accepted' else 'declined' end
 where d.id=p_id and d.recipient=u and d.status='pending' and d.expires_at>now()
 and exists(select 1 from public.studio_friendships f where f.id=d.friendship_id and f.status='accepted' and (f.requester=u or f.recipient=u))
 returning d.room into c;
 if not found then raise exception 'Davet artık geçerli değil'; end if;
 return case when p_accept then c else null end;
end $$;

create or replace function studio_private.studio_duel_cancel(p_id uuid) returns void
language plpgsql security definer set search_path=pg_catalog as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 update public.studio_duel_invites set status='cancelled' where id=p_id and sender=auth.uid() and status='pending';
end $$;
-- Privileged functions live in a non-exposed schema; public RPCs only delegate.
create or replace function public.studio_friend_panel() returns jsonb
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_friend_panel() $$;
create or replace function public.studio_friend_request(p_code text) returns void
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_friend_request(p_code) $$;
create or replace function public.studio_friend_reply(p_id uuid,p_accept boolean) returns void
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_friend_reply(p_id,p_accept) $$;
create or replace function public.studio_friend_remove(p_id uuid) returns void
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_friend_remove(p_id) $$;
create or replace function public.studio_duel_invite(p_friendship uuid,p_room text) returns uuid
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_duel_invite(p_friendship,p_room) $$;
create or replace function public.studio_duel_reply(p_id uuid,p_accept boolean) returns text
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_duel_reply(p_id,p_accept) $$;
create or replace function public.studio_duel_cancel(p_id uuid) returns void
language sql security invoker set search_path=pg_catalog as $$ select studio_private.studio_duel_cancel(p_id) $$;
revoke all on function studio_private.studio_friend_panel(),studio_private.studio_friend_request(text),studio_private.studio_friend_reply(uuid,boolean),studio_private.studio_friend_remove(uuid),studio_private.studio_duel_invite(uuid,text),studio_private.studio_duel_reply(uuid,boolean),studio_private.studio_duel_cancel(uuid) from public,anon,authenticated;
grant execute on function studio_private.studio_friend_panel(),studio_private.studio_friend_request(text),studio_private.studio_friend_reply(uuid,boolean),studio_private.studio_friend_remove(uuid),studio_private.studio_duel_invite(uuid,text),studio_private.studio_duel_reply(uuid,boolean),studio_private.studio_duel_cancel(uuid) to authenticated;
revoke all on function public.studio_friend_panel(),public.studio_friend_request(text),public.studio_friend_reply(uuid,boolean),public.studio_friend_remove(uuid),public.studio_duel_invite(uuid,text),public.studio_duel_reply(uuid,boolean),public.studio_duel_cancel(uuid) from public,anon,authenticated;
grant execute on function public.studio_friend_panel(),public.studio_friend_request(text),public.studio_friend_reply(uuid,boolean),public.studio_friend_remove(uuid),public.studio_duel_invite(uuid,text),public.studio_duel_reply(uuid,boolean),public.studio_duel_cancel(uuid) to authenticated;
commit;

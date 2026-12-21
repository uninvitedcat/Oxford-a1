-- Private multiplayer game rooms. Existing progress, friends and duel tables are unchanged.
create schema vt_games_private;
revoke all on schema vt_games_private from public,anon;
grant usage on schema vt_games_private to authenticated;

create table vt_games_private.vt_game_rooms(
 id uuid primary key default gen_random_uuid(),
 secret text not null default replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''),
 code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
 host uuid not null references auth.users(id) on delete cascade,
 game text not null check(game in ('merge','blocks','platform','race','kitchen','treasure')),
 status text not null default 'waiting' check(status in ('waiting','playing','closed')),
 seed bigint not null default floor(random()*2147483646+1)::bigint,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '2 hours'
);
create table vt_games_private.vt_game_members(
 room_id uuid not null references vt_games_private.vt_game_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 joined_at timestamptz not null default now(),
 primary key(room_id,user_id)
);
create table vt_games_private.vt_game_invites(
 id uuid primary key default gen_random_uuid(),
 room_id uuid not null references vt_games_private.vt_game_rooms(id) on delete cascade,
 friendship_id uuid not null references public.studio_friendships(id) on delete cascade,
 sender uuid not null references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','accepted','declined')),
 expires_at timestamptz not null default now()+interval '5 minutes',
 unique(room_id,recipient)
);
create index vt_game_rooms_host on vt_games_private.vt_game_rooms(host,created_at);
create index vt_game_members_user on vt_games_private.vt_game_members(user_id,room_id);
create index vt_game_invite_recipient on vt_games_private.vt_game_invites(recipient,status,expires_at);
create index vt_game_invite_friend on vt_games_private.vt_game_invites(friendship_id);
alter table vt_games_private.vt_game_rooms enable row level security;
alter table vt_games_private.vt_game_members enable row level security;
alter table vt_games_private.vt_game_invites enable row level security;
revoke all on vt_games_private.vt_game_rooms,vt_games_private.vt_game_members,vt_games_private.vt_game_invites from public,anon,authenticated;

create function vt_games_private.vt_game_room(
 p_action text, p_room uuid default null, p_code text default null, p_game text default null,
 p_friend uuid default null, p_invite uuid default null, p_accept boolean default false
) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
 u uuid:=auth.uid(); r vt_games_private.vt_game_rooms%rowtype;
 v_inv vt_games_private.vt_game_invites%rowtype; peer uuid; roster jsonb; result jsonb; capacity integer;
begin
 if u is null then raise exception 'Giriş yapmalısın'; end if;
 if p_action='invites' then
  select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'game',g.game,'name',coalesce(p.name,'Arkadaş')) order by i.expires_at desc),'[]'::jsonb) into result
  from vt_games_private.vt_game_invites i join vt_games_private.vt_game_rooms g on g.id=i.room_id
  join public.studio_friendships f on f.id=i.friendship_id and f.status='accepted'
  left join public.profiles p on p.id=i.sender
  where i.recipient=u and i.status='pending' and i.expires_at>now() and g.status='waiting' and g.expires_at>now();
  return result;
 end if;
 if p_action='create' then
  if p_game is null or p_game not in ('merge','blocks','platform','race','kitchen','treasure') then raise exception 'Geçersiz oyun'; end if;
  -- Old rooms are ephemeral, so expiration also removes their memberships and invites.
  delete from vt_games_private.vt_game_rooms where expires_at<now();
  update vt_games_private.vt_game_rooms set status='closed' where host=u and status='waiting';
  insert into vt_games_private.vt_game_rooms(host,game) values(u,p_game) returning * into r;
  insert into vt_games_private.vt_game_members(room_id,user_id) values(r.id,u);
 elsif p_action='reply' then
  select * into v_inv from vt_games_private.vt_game_invites where id=p_invite and recipient=u and status='pending' and expires_at>now() for update;
  if not found then raise exception 'Davetin süresi doldu'; end if;
  if not exists(select 1 from public.studio_friendships f where f.id=v_inv.friendship_id and f.status='accepted' and (f.recipient=u or f.requester=u)) then raise exception 'Davet artık geçerli değil'; end if;
  if not p_accept then
   update vt_games_private.vt_game_invites set status='declined' where id=v_inv.id; return 'null'::jsonb;
  end if;
  select * into r from vt_games_private.vt_game_rooms where id=v_inv.room_id and status='waiting' and expires_at>now() for update;
  if not found then raise exception 'Oda kapanmış'; end if;
  capacity:=case when r.game in ('merge','blocks','platform') then 2 else 4 end;
  if not exists(select 1 from vt_games_private.vt_game_members where room_id=r.id and user_id=u) then
   if (select count(*) from vt_games_private.vt_game_members where room_id=r.id)>=capacity then raise exception 'Oda dolu'; end if;
   insert into vt_games_private.vt_game_members(room_id,user_id) values(r.id,u);
  end if;
  update vt_games_private.vt_game_invites set status='accepted' where id=v_inv.id;
 elsif p_action='join' then
  if p_code is null or upper(trim(p_code)) !~ '^[0-9A-F]{10}$' then raise exception 'Oda kodunu kontrol et'; end if;
  select * into r from vt_games_private.vt_game_rooms where code=upper(trim(p_code)) and status='waiting' and expires_at>now() for update;
  if not found then raise exception 'Oda bulunamadı veya oyun başladı'; end if;
  capacity:=case when r.game in ('merge','blocks','platform') then 2 else 4 end;
  if not exists(select 1 from vt_games_private.vt_game_members where room_id=r.id and user_id=u) then
   if (select count(*) from vt_games_private.vt_game_members where room_id=r.id)>=capacity then raise exception 'Oda dolu'; end if;
   insert into vt_games_private.vt_game_members(room_id,user_id) values(r.id,u);
  end if;
 else
  select * into r from vt_games_private.vt_game_rooms x where x.id=p_room and x.expires_at>now()
   and exists(select 1 from vt_games_private.vt_game_members m where m.room_id=x.id and m.user_id=u) for update;
  if not found then raise exception 'Oda artık mevcut değil'; end if;
  if p_action='leave' then
   if r.host=u or r.status='playing' then update vt_games_private.vt_game_rooms set status='closed' where id=r.id;
   else delete from vt_games_private.vt_game_members where room_id=r.id and user_id=u; end if;
   return 'null'::jsonb;
  elsif p_action='start' then
   if r.host<>u or r.status<>'waiting' then raise exception 'Yalnızca oda sahibi başlatabilir'; end if;
   if (select count(*) from vt_games_private.vt_game_members where room_id=r.id)<2 then raise exception 'Bir arkadaşın katılmalı'; end if;
   update vt_games_private.vt_game_rooms set status='playing' where id=r.id returning * into r;
  elsif p_action='invite' then
   if r.host<>u or r.status<>'waiting' then raise exception 'Oda davete açık değil'; end if;
   select case when f.requester=u then f.recipient else f.requester end into peer
   from public.studio_friendships f where f.id=p_friend and f.status='accepted' and (f.requester=u or f.recipient=u);
   if peer is null then raise exception 'Yalnızca arkadaşlarına davet gönderebilirsin'; end if;
   if exists(select 1 from vt_games_private.vt_game_members where room_id=r.id and user_id=peer) then raise exception 'Arkadaşın zaten odada'; end if;
   insert into vt_games_private.vt_game_invites(room_id,friendship_id,sender,recipient) values(r.id,p_friend,u,peer)
   on conflict(room_id,recipient) do update set status='pending',expires_at=now()+interval '5 minutes',friendship_id=excluded.friendship_id;
  elsif p_action<>'info' then raise exception 'Geçersiz işlem';
  end if;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.user_id,'name',coalesce(p.name,'Oyuncu')) order by (m.user_id=r.host) desc,m.joined_at),'[]'::jsonb)
 into roster from vt_games_private.vt_game_members m left join public.profiles p on p.id=m.user_id where m.room_id=r.id;
 return jsonb_build_object('id',r.id,'secret',r.secret,'code',r.code,'host',r.host,'game',r.game,'status',r.status,'seed',r.seed,'players',roster);
end $$;
create function public.vt_game_room(
 p_action text, p_room uuid default null, p_code text default null, p_game text default null,
 p_friend uuid default null, p_invite uuid default null, p_accept boolean default false
) returns jsonb language sql security invoker set search_path=pg_catalog as $$
 select vt_games_private.vt_game_room(p_action,p_room,p_code,p_game,p_friend,p_invite,p_accept)
$$;
revoke all on function vt_games_private.vt_game_room(text,uuid,text,text,uuid,uuid,boolean),public.vt_game_room(text,uuid,text,text,uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function vt_games_private.vt_game_room(text,uuid,text,text,uuid,uuid,boolean),public.vt_game_room(text,uuid,text,text,uuid,uuid,boolean) to authenticated;

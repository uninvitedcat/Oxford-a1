begin;
create table vt_social_private.calls(
 id uuid primary key default gen_random_uuid(), friendship uuid not null references public.studio_friendships(id) on delete cascade,
 caller uuid not null references auth.users(id) on delete cascade, callee uuid not null references auth.users(id) on delete cascade,
 offer jsonb, answer jsonb, status text not null default 'ringing' check(status in ('ringing','active','ended')),
 created timestamptz not null default now(), expires timestamptz not null default now()+interval '90 seconds'
);
create index on vt_social_private.calls(callee,status,expires);
create index on vt_social_private.calls(caller,status,expires);
alter table vt_social_private.calls enable row level security;
create function vt_social_private.voice(a text,p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,vt_social_private,public as $$
declare u uuid:=auth.uid(); f uuid; dest uuid; r vt_social_private.calls%rowtype; d jsonb;
begin
 if u is null then raise exception 'Giriş yapmalısın';end if;
 if a='incoming' then
 select * into r from vt_social_private.calls where callee=u and status='ringing' and expires>now() and exists(select 1 from public.studio_friendships s where s.id=friendship and s.status='accepted') order by created desc limit 1;
 if not found then return null;end if;
 return jsonb_build_object('id',r.id,'name',coalesce((select name from public.profiles where id=r.caller),'Arkadaş'));
 elsif a='call' then
 f:=(p->>'friend')::uuid;select case when requester=u then recipient else requester end into dest from public.studio_friendships where id=f and status='accepted' and u in (requester,recipient);
 if dest is null then raise exception 'Arkadaş bulunamadı';end if;
 if (select count(*) from vt_social_private.calls where caller=u and created>now()-interval '1 minute')>=4 then raise exception 'Biraz bekle';end if;
 d:=p->'description';if d->>'type' is distinct from 'offer' or length(d->>'sdp') not between 1 and 24000 then raise exception 'Geçersiz bağlantı';end if;
 update vt_social_private.calls set status='ended',offer=null,answer=null where u in (caller,callee) and status<>'ended';
 insert into vt_social_private.calls(friendship,caller,callee,offer) values(f,u,dest,d) returning * into r;
 else
 select * into r from vt_social_private.calls where id=(p->>'id')::uuid and u in (caller,callee) for update;
 if not found then raise exception 'Arama bulunamadı';end if;
 if r.expires<=now() or not exists(select 1 from public.studio_friendships s where s.id=r.friendship and s.status='accepted') then update vt_social_private.calls set status='ended',offer=null,answer=null where id=r.id returning * into r;end if;
 if a='answer' then
 if r.callee<>u or r.status<>'ringing' then raise exception 'Arama artık geçerli değil';end if;
 d:=p->'description';if d->>'type' is distinct from 'answer' or length(d->>'sdp') not between 1 and 24000 then raise exception 'Geçersiz bağlantı';end if;
 update vt_social_private.calls set status='active',answer=d,expires=now()+interval '2 hours' where id=r.id returning * into r;
 elsif a='end' then update vt_social_private.calls set status='ended',offer=null,answer=null where id=r.id returning * into r;
 elsif a<>'info' then raise exception 'Bilinmeyen işlem';end if;
 end if;
 return jsonb_build_object('id',r.id,'status',r.status,'offer',case when r.callee=u then r.offer else null end,'answer',case when r.caller=u then r.answer else null end);
end$$;
revoke all on function vt_social_private.voice(text,jsonb) from public,anon,authenticated;
grant execute on function vt_social_private.voice(text,jsonb) to authenticated;
create function public.vt_voice(p_action text,p jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path=pg_catalog,vt_social_private as $$select vt_social_private.voice(p_action,p)$$;
revoke all on function public.vt_voice(text,jsonb) from public,anon;
grant execute on function public.vt_voice(text,jsonb) to authenticated;
commit;

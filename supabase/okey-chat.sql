begin;
create schema if not exists vt_social_private;
revoke all on schema vt_social_private from public,anon,authenticated;
create table vt_social_private.messages(
 id bigint generated always as identity primary key, friendship uuid not null references public.studio_friendships(id) on delete cascade,
 sender uuid not null references auth.users(id) on delete cascade, body text not null check(length(body) between 1 and 1000),
 created timestamptz not null default now(), read_at timestamptz
);
create index on vt_social_private.messages(friendship,id desc);
create index on vt_social_private.messages(sender,created);
create table vt_social_private.tables(
 id uuid primary key default gen_random_uuid(), code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
 host uuid not null references auth.users(id) on delete cascade, players uuid[] not null, state jsonb, created timestamptz default now(), updated timestamptz default now()
);
create table vt_social_private.table_chat(id bigint generated always as identity primary key, room uuid not null references vt_social_private.tables(id) on delete cascade, sender uuid not null references auth.users(id) on delete cascade, body text not null check(length(body) between 1 and 500), created timestamptz default now());
create index on vt_social_private.table_chat(room,id desc);
alter table vt_social_private.messages enable row level security;
alter table vt_social_private.tables enable row level security;
alter table vt_social_private.table_chat enable row level security;
-- Tile ID 0..103: two copies of 52 faces; 104,105 are false jokers.
create function vt_social_private.face(t int,j int) returns int language sql immutable set search_path=pg_catalog as $$select case when t>=104 then j else t/2 end$$;
create function vt_social_private.meld(g jsonb,j int, pair boolean default false) returns int language plpgsql immutable set search_path=pg_catalog,vt_social_private as $$
declare n int:=jsonb_array_length(g); f int[]; wild int; c int; v int; a int; b int; cnt int; best int:=-1;
begin
 if n<2 or n>13 then return -1;end if;
 select coalesce(array_agg(vt_social_private.face(t,j)) filter(where not(t<104 and t/2=j)),array[]::int[]),count(*) filter(where t<104 and t/2=j) into f,wild from (select value::int t from jsonb_array_elements_text(g)) x;
 if pair then if n=2 and (cardinality(f)<=1 or f[1]=f[2]) then return 0;end if;return -1;end if;
 if n<3 then return -1;end if;
 if n<=4 and (select count(distinct x%13) from unnest(f)x)<=1 and (select count(distinct x/13) from unnest(f)x)=cardinality(f) then best:=n*coalesce(f[1]%13+1,13);end if;
 if (select count(distinct x/13) from unnest(f)x)<=1 and (select count(distinct x) from unnest(f)x)=cardinality(f) then
 for a in 1..(14-n) loop b:=a+n-1;if not exists(select 1 from unnest(f)x where x%13+1 not between a and b) then best:=greatest(best,(a+b)*n/2);end if;end loop;end if;
 return best;
end$$;
create function vt_social_private.deal() returns jsonb language plpgsql volatile set search_path=pg_catalog,vt_social_private as $$
declare d int[]; indic int; j int; h jsonb:='[]'; i int;
begin
 select array_agg(x order by random()) into d from generate_series(0,103)x;
 indic:=d[1];j:=(indic/2/13)*13+(indic/2%13+1)%13;
 select array_agg(x order by random()) into d from unnest(d[2:104]||array[104,105])x;
 h:=jsonb_build_array(to_jsonb(d[1:22]),to_jsonb(d[23:43]),to_jsonb(d[44:64]),to_jsonb(d[65:85]));
 return jsonb_build_object('hands',h,'stock',to_jsonb(d[86:105]),'indicator',indic,'joker',j,'turn',0,'phase','discard','opened',jsonb_build_array('','','',''),'discards',jsonb_build_array('[]'::jsonb,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb),'melds','[]'::jsonb,'taken',null,'winner',null,'scores',null,'rev',0);
end$$;
create function vt_social_private.finish(s jsonb,w int) returns jsonb language plpgsql immutable set search_path=pg_catalog,vt_social_private as $$
declare scores jsonb:='[]';i int;v int;j int:=(s->>'joker')::int;
begin
 for i in 0..3 loop
 if i=w then v:=-101;elsif s->'opened'->>i='' then v:=202;else select coalesce(sum(case when t<104 and t/2=j then 101 else vt_social_private.face(t,j)%13+1 end),0) into v from (select value::int t from jsonb_array_elements_text(s->'hands'->i))a; if s->'opened'->>i='pair' then v:=v*2;end if;end if;
 scores:=scores||to_jsonb(v);end loop;
 return s||jsonb_build_object('winner',w,'scores',scores,'phase','finished');
end$$;
create function vt_social_private.move(s jsonb,i int,a text,p jsonb) returns jsonb language plpgsql set search_path=pg_catalog,vt_social_private as $$
declare h jsonb:=s->'hands'->i; st jsonb:=s->'stock'; dr jsonb:=s->'discards'; prev int:=(i+3)%4; j int:=(s->>'joker')::int; t int; g jsonb; groups jsonb; ids int[]; countids int; points int:=0; v int; mode text:=coalesce(p->>'mode','normal'); opened text:=s->'opened'->>i; idx int; old jsonb; taken int:=(s->>'taken')::int;
begin
 if s->>'phase'='finished' or (s->>'turn')::int<>i then raise exception 'Sıra sende değil';end if;
 if a in ('draw','take') then
 if s->>'phase'<>'draw' then raise exception 'Önce taş at';end if;
 if a='draw' then if jsonb_array_length(st)=0 then return vt_social_private.finish(s,-1);end if;t:=(st->>0)::int;st:=st-0;
 else old:=dr->prev;if jsonb_array_length(old)=0 then raise exception 'Alınacak taş yok';end if;t:=(old->>-1)::int;dr:=jsonb_set(dr,array[prev::text],old-(-1));s:=jsonb_set(s,'{taken}',to_jsonb(t));end if;
 h:=h||to_jsonb(t);s:=s||jsonb_build_object('phase','discard','stock',st,'discards',dr);
 elsif a='discard' then
 if s->>'phase'<>'discard' then raise exception 'Önce taş çek';end if;t:=(p->>'tile')::int;if t is null or not h @> to_jsonb(array[t]) then raise exception 'Geçersiz taş';end if;
 if taken is not null and opened='' then raise exception 'Yandan alınan taşla el açmalısın';end if;
 select coalesce(jsonb_agg(value),'[]') into h from jsonb_array_elements(h) where value<>to_jsonb(t);
 dr:=jsonb_set(dr,array[i::text],(dr->i)||to_jsonb(t));
 s:=s||jsonb_build_object('discards',dr,'taken',null,'turn',(i+1)%4,'phase','draw');
 if jsonb_array_length(h)=0 then s:=jsonb_set(s,array['hands',i::text],h);return vt_social_private.finish(s,i);end if;
 elsif a='return' then
 if taken is null or s->>'phase'<>'discard' or not h @> to_jsonb(array[taken]) then raise exception 'Taş iade edilemez';end if;
 select coalesce(jsonb_agg(value),'[]') into h from jsonb_array_elements(h) where value<>to_jsonb(taken);
 s:=s||jsonb_build_object('discards',jsonb_set(dr,array[prev::text],(dr->prev)||to_jsonb(taken)),'phase','draw','taken',null);
 elsif a in ('open','extend') then
 if s->>'phase'<>'discard' then raise exception 'Önce taş çek';end if;
 if mode not in ('normal','pair') then raise exception 'Geçersiz açma';end if;
 if a='extend' then
 if opened='' then raise exception 'Önce el aç';end if;idx:=(p->>'index')::int;old:=s->'melds'->idx;
 if idx is null or idx<0 or old is null or old->>'mode'='pair' then raise exception 'Geçersiz per';end if;
 g:=p->'tiles';if jsonb_typeof(g)<>'array' or jsonb_array_length(g)<>1 or vt_social_private.meld((old->'tiles')||g,j)<0 then raise exception 'Taş bu pere uymuyor';end if;
 groups:=jsonb_build_array(g);
 else groups:=p->'groups';if jsonb_typeof(groups)<>'array' or jsonb_array_length(groups)<1 or jsonb_array_length(groups)>11 then raise exception 'Per seç';end if;
 for g in select value from jsonb_array_elements(groups) loop v:=vt_social_private.meld(g,j,mode='pair');if v<0 then raise exception 'Geçersiz per';end if;points:=points+v;end loop;
 if opened='' and ((mode='normal' and points<101) or (mode='pair' and jsonb_array_length(groups)<5)) then raise exception '101 puan veya beş çift gerekiyor';end if;
 if opened<>'' and opened<>mode then raise exception 'Açma türü değiştirilemez';end if;
 end if;
 select array_agg(t),count(distinct t) into ids,countids from (select x.value::int t from jsonb_array_elements(groups) a cross join lateral jsonb_array_elements_text(a.value)x)b;
 if cardinality(ids) is null or cardinality(ids)<>countids or not h @> to_jsonb(ids) or cardinality(ids)>=jsonb_array_length(h) then raise exception 'Geçersiz taş seçimi; bir taş atmak için kalmalı';end if;
 if opened='' and taken is not null and not taken=any(ids) then raise exception 'Yandan alınan taşı açtığın perde kullan';end if;
 select coalesce(jsonb_agg(value),'[]') into h from jsonb_array_elements(h) where not (value::text::int=any(ids));
 if a='extend' then s:=jsonb_set(s,array['melds',idx::text,'tiles'],(old->'tiles')||g);
 else for g in select value from jsonb_array_elements(groups) loop s:=jsonb_set(s,'{melds}',(s->'melds')||jsonb_build_array(jsonb_build_object('seat',i,'mode',mode,'tiles',g)));end loop;s:=jsonb_set(s,array['opened',i::text],to_jsonb(mode));end if;
 else raise exception 'Bilinmeyen hamle';end if;
 s:=jsonb_set(s,array['hands',i::text],h);return s;
end$$;
create function vt_social_private.social(p_action text,p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,vt_social_private,public as $$
declare u uuid:=auth.uid(); f uuid; other uuid; r vt_social_private.tables%rowtype; i int; s jsonb; outp jsonb; txt text; roomid uuid; rev int;
begin
 if u is null then raise exception 'Giriş yapmalısın';end if;
 if p_action='inbox' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'name',coalesce(pr.name,'Arkadaş'),'unread',(select count(*) from vt_social_private.messages m where m.friendship=a.id and m.sender<>u and m.read_at is null),'last',(select body from vt_social_private.messages m where m.friendship=a.id order by id desc limit 1)) order by a.created_at desc) from public.studio_friendships a left join public.profiles pr on pr.id=case when a.requester=u then a.recipient else a.requester end where a.status='accepted' and u in (a.requester,a.recipient)),'[]');
 elsif p_action in ('messages','send') then
 f:=(p->>'friend')::uuid;if not exists(select 1 from public.studio_friendships a where a.id=f and a.status='accepted' and u in (a.requester,a.recipient)) then raise exception 'Arkadaş bulunamadı';end if;
 if p_action='send' then txt:=btrim(p->>'body');if txt is null or length(txt) not between 1 and 1000 then raise exception 'Mesaj 1–1000 karakter olmalı';end if;
 if (select count(*) from vt_social_private.messages where sender=u and created>now()-interval '1 minute')>=30 then raise exception 'Biraz bekle';end if;
 insert into vt_social_private.messages(friendship,sender,body) values(f,u,txt);
 else update vt_social_private.messages set read_at=now() where friendship=f and sender<>u and read_at is null;end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'mine',sender=u,'body',body,'created',created) order by id) from (select * from vt_social_private.messages where friendship=f order by id desc limit 100)m),'[]');
 elsif p_action='create' then
 insert into vt_social_private.tables(host,players) values(u,array[u]) returning * into r;
 elsif p_action='join' then
 select * into r from vt_social_private.tables where code=upper(btrim(p->>'code')) and updated>now()-interval '1 day' for update;
 if not found then raise exception 'Masa bulunamadı';end if;
 if not u=any(r.players) then
 if r.state is not null or cardinality(r.players)>=4 then raise exception 'Masa dolu veya oyun başladı';end if;
 if not exists(select 1 from public.studio_friendships a where a.status='accepted' and ((a.requester=u and a.recipient=r.host) or (a.recipient=u and a.requester=r.host))) then raise exception 'Sadece masa sahibinin arkadaşları katılabilir';end if;
 update vt_social_private.tables set players=players||u,updated=now() where id=r.id returning * into r;end if;
 else
 roomid:=(p->>'room')::uuid;select * into r from vt_social_private.tables where id=roomid and u=any(players) for update;
 if not found then raise exception 'Masa bulunamadı';end if;
 i:=array_position(r.players,u)-1;
 if p_action='start' then if r.host<>u or cardinality(r.players)<>4 or r.state is not null then raise exception 'Dört oyuncu gerekiyor';end if;update vt_social_private.tables set state=vt_social_private.deal(),updated=now() where id=r.id returning * into r;
 elsif p_action='move' then
 if r.state is null then raise exception 'Oyun başlamadı';end if;
 if (p->>'rev')::int is distinct from (r.state->>'rev')::int then raise exception 'Masa güncellendi; yeniden dene';end if;
 s:=vt_social_private.move(r.state,i,p->>'action',p);s:=jsonb_set(s,'{rev}',to_jsonb((r.state->>'rev')::int+1));update vt_social_private.tables set state=s,updated=now() where id=r.id returning * into r;
 elsif p_action='table_send' then txt:=btrim(p->>'body');if txt is null or length(txt) not between 1 and 500 then raise exception 'Mesaj çok uzun';end if;
 if (select count(*) from vt_social_private.table_chat where room=r.id and sender=u and created>now()-interval '1 minute')>=25 then raise exception 'Biraz bekle';end if;insert into vt_social_private.table_chat(room,sender,body) values(r.id,u,txt);
 elsif p_action='leave' then
 if r.state is not null and r.state->>'phase'<>'finished' then update vt_social_private.tables set state=vt_social_private.finish(state,-1)||jsonb_build_object('abandoned',true),updated=now() where id=r.id;
 elsif r.state is null then if r.host=u then update vt_social_private.tables set players=array[]::uuid[] where id=r.id;else update vt_social_private.tables set players=array_remove(players,u) where id=r.id;end if;end if;return '{}'::jsonb;
 elsif p_action<>'view' then raise exception 'Bilinmeyen işlem';end if;
 end if;
 i:=array_position(r.players,u)-1;s:=r.state;
 if s is not null then s:=(s-'hands'-'stock'-'taken')||jsonb_build_object('hand',r.state->'hands'->i,'stockCount',jsonb_array_length(r.state->'stock'),'counts',(select jsonb_agg(jsonb_array_length(value)) from jsonb_array_elements(r.state->'hands')),'taken',case when (r.state->>'turn')::int=i then r.state->'taken' else null end);end if;
 return jsonb_build_object('id',r.id,'code',r.code,'host',r.host=u,'seat',i,'players',(select jsonb_agg(coalesce(pr.name,'Oyuncu') order by ord) from unnest(r.players) with ordinality a(uid,ord) left join public.profiles pr on pr.id=a.uid),'state',s,'chat',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'mine',sender=u,'name',coalesce(pr.name,'Oyuncu'),'body',body,'created',created) order by m.id) from (select * from vt_social_private.table_chat where room=r.id order by id desc limit 80)m left join public.profiles pr on pr.id=m.sender),'[]'));
end$$;
-- Expose one authenticated invoker wrapper; private implementation explicitly checks identity and membership.
revoke all on all functions in schema vt_social_private from public,anon,authenticated;
grant usage on schema vt_social_private to authenticated;
grant execute on function vt_social_private.social(text,jsonb) to authenticated;
create function public.vt_social(p_action text,p jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path=pg_catalog,vt_social_private as $$select vt_social_private.social(p_action,p)$$;
revoke all on function public.vt_social(text,jsonb) from public,anon;
grant execute on function public.vt_social(text,jsonb) to authenticated;
commit;

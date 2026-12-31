-- شغّل الملف مرة واحدة في Supabase > SQL Editor
create table public.answers (
  id bigint generated always as identity primary key,
  response text not null check (response in ('chance','know','no')),
  response_at timestamptz not null default now()
);
alter table public.answers enable row level security;
revoke all on public.answers from anon, authenticated;
grant select on public.answers to authenticated;
create policy "owner reads" on public.answers for select to authenticated using (true);

create function public.submit_response(p_choice text) returns void
language sql security definer set search_path = public
as $$ insert into public.answers (response) values (p_choice); $$;
revoke all on function public.submit_response(text) from public;
grant execute on function public.submit_response(text) to anon;

-- نفّذ هذا الملف مرة واحدة في Supabase > SQL Editor.
-- لا تفعّل القراءة العامة. لوحة المتابعة تقرأ البيانات بعد تسجيل دخول المستخدم فقط.

create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  opened_at timestamptz not null default now(),
  response text check (response in ('chance','know')),
  response_at timestamptz
);

alter table public.visits enable row level security;

-- لا توجد سياسات SELECT عامة. القراءة مسموحة للمستخدمين المسجلين فقط.
create policy "authenticated dashboard can read visits"
on public.visits for select
to authenticated
using (true);

create or replace function public.register_visit()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare new_id uuid;
begin
  insert into public.visits default values returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.submit_response(p_visit_id uuid, p_choice text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_choice not in ('chance','know') then
    raise exception 'Invalid choice';
  end if;
  update public.visits
     set response = p_choice, response_at = now()
   where id = p_visit_id and response is null;
  return found;
end;
$$;

revoke all on function public.register_visit() from public;
grant execute on function public.register_visit() to anon, authenticated;
revoke all on function public.submit_response(uuid,text) from public;
grant execute on function public.submit_response(uuid,text) to anon, authenticated;

-- لا تمنح anon أي صلاحية مباشرة على الجدول.
revoke all on public.visits from anon;
grant select on public.visits to authenticated;

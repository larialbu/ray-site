-- Migration 003: Mensageria em tempo real disfarçada ("Bilhetes")
-- Habilita tabela chat_messages com RLS autenticado e Supabase Realtime.

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null,
  sender_email text not null default '',
  sender_name text not null default '',
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_created on public.chat_messages(created_at asc);

alter table public.chat_messages enable row level security;

drop policy if exists "auth_chat_messages" on public.chat_messages;

create policy "auth_chat_messages" on public.chat_messages
  for all to authenticated using (true) with check (true);

-- Habilita Realtime (entrega instantânea sem F5)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;

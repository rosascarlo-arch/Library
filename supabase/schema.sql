-- Run this in Supabase > SQL Editor
create table books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null, author text not null, isbn text,
  copies int not null check (copies >= 1),
  available int not null check (available >= 0),
  created_at timestamptz default now()
);
create table borrowers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, contact text not null,
  created_at timestamptz default now()
);
create table loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  book_id uuid not null references books(id) on delete cascade,
  borrower_id uuid not null references borrowers(id) on delete cascade,
  borrowed_at date not null default current_date,
  due_date date not null,
  returned_at date,
  penalty numeric not null default 0,
  created_at timestamptz default now()
);

alter table books enable row level security;
alter table borrowers enable row level security;
alter table loans enable row level security;

create policy "own books" on books for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own borrowers" on borrowers for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own loans" on loans for all using (user_id = auth.uid()) with check (user_id = auth.uid());

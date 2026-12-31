-- Every business-owned table carries business_id, and links between those tables
-- use (business_id, id) pairs. The database itself then refuses a quotation in
-- one business that points at a customer of another.

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  is_admin boolean not null default false, -- runs the SaaS itself; set only by scripts/make-admin.ts
  created_at timestamptz not null default now()
);

create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  phone text not null default '',
  address text not null default '',
  terms text not null default '',
  logo text not null default '', -- small data: URL, resized in the browser
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  plan_until date, -- last paid day; null together with a paid plan means no end
  trial_until date not null default (now() at time zone 'Asia/Kolkata')::date + 30,
  requested_plan text check (requested_plan in ('pro', 'business')),
  last_quotation integer not null default 100,
  created_at timestamptz not null default now()
);

create table employees (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  phone text not null default '',
  job text not null check (job in ('cook', 'server', 'helper', 'driver', 'manager')),
  pay_type text not null check (pay_type in ('day', 'month')),
  wage numeric(12,2) not null check (wage >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table memberships (
  user_id uuid not null references users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'employee')),
  employee_id uuid,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id),
  unique (business_id, employee_id),
  check (role <> 'employee' or employee_id is not null),
  foreign key (business_id, employee_id) references employees (business_id, id)
);

create table sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  foreign key (user_id, business_id) references memberships (user_id, business_id) on delete cascade
);
create index sessions_expires on sessions (expires_at);

-- Join and password links. Only the hash is stored; a link works once.
create table links (
  token_hash text primary key,
  kind text not null check (kind in ('join', 'reset')),
  business_id uuid not null references businesses(id) on delete cascade,
  role text check (role in ('manager', 'employee')),
  employee_id uuid,
  user_id uuid references users(id) on delete cascade,
  expires_at timestamptz not null,
  foreign key (business_id, employee_id) references employees (business_id, id) on delete cascade,
  check ((kind = 'join' and role is not null) or (kind = 'reset' and user_id is not null)),
  check (role is distinct from 'employee' or employee_id is not null)
);

create table login_failures (
  email text not null,
  at timestamptz not null default now()
);
create index login_failures_email on login_failures (email, at);

create table customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  phone text not null default '',
  address text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (business_id, id)
);
create index customers_business on customers (business_id, name);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  rate numeric(12,2) not null check (rate >= 0),
  per_plate boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id),
  unique (business_id, name)
);

-- A confirmed quotation is the event: same row, status 'confirmed'.
create table quotations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  number integer not null,
  customer_id uuid not null,
  event_type text not null check (event_type in ('wedding', 'reception', 'annaprashan', 'birthday', 'shraddha', 'corporate', 'other')),
  event_date date not null,
  slot text not null check (slot in ('morning', 'noon', 'night')),
  guests integer not null check (guests > 0),
  venue text not null default '',
  discount numeric(12,2) not null default 0 check (discount >= 0),
  discount_is_percent boolean not null default false,
  advance numeric(12,2) not null default 0 check (advance >= 0),
  terms text not null default '',
  status text not null default 'draft' check (status in ('draft', 'sent', 'confirmed', 'cancelled')),
  staff_needed integer not null default 1 check (staff_needed > 0),
  created_at timestamptz not null default now(),
  unique (business_id, id),
  unique (business_id, number),
  check (not discount_is_percent or discount <= 100),
  foreign key (business_id, customer_id) references customers (business_id, id)
);
create index quotations_date on quotations (business_id, status, event_date);

create table quotation_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  quotation_id uuid not null,
  position integer not null,
  name text not null,
  quantity numeric(12,2) not null check (quantity >= 0),
  rate numeric(12,2) not null check (rate >= 0),
  per_plate boolean not null default false,
  foreign key (business_id, quotation_id) references quotations (business_id, id) on delete cascade
);
create index quotation_items_quotation on quotation_items (business_id, quotation_id, position);

create table customer_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  quotation_id uuid not null,
  paid_on date not null,
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  foreign key (business_id, quotation_id) references quotations (business_id, id)
);
create index customer_payments_quotation on customer_payments (business_id, quotation_id);

create table event_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  quotation_id uuid not null,
  description text not null,
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  foreign key (business_id, quotation_id) references quotations (business_id, id)
);
create index event_expenses_quotation on event_expenses (business_id, quotation_id);

create table event_staff (
  business_id uuid not null,
  quotation_id uuid not null,
  employee_id uuid not null,
  day_rate numeric(12,2) not null, -- copied when assigned, so a later raise leaves past events alone
  primary key (quotation_id, employee_id),
  foreign key (business_id, quotation_id) references quotations (business_id, id) on delete cascade,
  foreign key (business_id, employee_id) references employees (business_id, id)
);
create index event_staff_employee on event_staff (business_id, employee_id);

create table attendance (
  business_id uuid not null,
  employee_id uuid not null,
  day date not null,
  status text not null check (status in ('present', 'half', 'absent')),
  overtime_hours numeric(4,1) not null default 0 check (overtime_hours between 0 and 24),
  day_rate numeric(12,2) not null, -- copied when marked, so a later raise leaves past wages alone
  primary key (employee_id, day),
  foreign key (business_id, employee_id) references employees (business_id, id)
);
create index attendance_day on attendance (business_id, day);

create table staff_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  employee_id uuid not null,
  paid_on date not null,
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  foreign key (business_id, employee_id) references employees (business_id, id)
);
create index staff_payments_employee on staff_payments (business_id, employee_id);

create view quotation_money as
select t.*, t.total - t.paid as due, t.total - t.wages - t.expenses as profit from (
  select q.business_id, q.id as quotation_id, i.subtotal,
    round(i.subtotal - least(i.subtotal, case when q.discount_is_percent then i.subtotal * q.discount / 100 else q.discount end)) as total,
    (select coalesce(sum(p.amount), 0) from customer_payments p where p.quotation_id = q.id) as paid,
    (select coalesce(sum(s.day_rate), 0) from event_staff s where s.quotation_id = q.id) as wages,
    (select coalesce(sum(e.amount), 0) from event_expenses e where e.quotation_id = q.id) as expenses
  from quotations q
  cross join lateral (select coalesce(sum(quantity * rate), 0) as subtotal from quotation_items where quotation_id = q.id) i
) t;

-- One overtime hour is an eighth of a day.
create view employee_money as
select e.business_id, e.id as employee_id, a.days, a.absent, a.overtime, a.earned, p.paid, a.earned - p.paid as due
from employees e
cross join lateral (
  select coalesce(sum(case status when 'present' then 1 when 'half' then 0.5 else 0 end), 0) as days,
    count(*) filter (where status = 'absent')::int as absent,
    coalesce(sum(overtime_hours), 0) as overtime,
    round(coalesce(sum(day_rate * (case status when 'present' then 1 when 'half' then 0.5 else 0 end) + day_rate * overtime_hours / 8), 0)) as earned
  from attendance where employee_id = e.id
) a
cross join lateral (select coalesce(sum(amount), 0) as paid from staff_payments where employee_id = e.id) p;

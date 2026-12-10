-- Run once in the Neon SQL editor (or: psql "$DATABASE_URL" -f schema.sql)
create table if not exists subjects (
  id          serial primary key,
  name        text not null,
  created_at  timestamptz not null default now()
);

create table if not exists practicals (
  id          serial primary key,
  subject_id  integer not null references subjects(id) on delete cascade,
  number      integer not null,
  unique (subject_id, number)
);

create table if not exists parts (
  id            serial primary key,
  practical_id  integer not null references practicals(id) on delete cascade,
  label         text not null
);

create table if not exists files (
  id            serial primary key,
  part_id       integer not null references parts(id) on delete cascade,
  name          text not null,
  url           text not null,
  download_url  text,
  size          integer not null default 0,
  content_type  text not null default '',
  created_at    timestamptz not null default now()
);

create index if not exists practicals_subject_idx on practicals(subject_id);
create index if not exists parts_practical_idx on parts(practical_id);
create index if not exists files_part_idx on files(part_id);

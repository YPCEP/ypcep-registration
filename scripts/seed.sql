-- Seed database for tests.
-- Only use the minimum requirements for the registration form.

create table if not exists "group"
(
	id varchar default gen_random_uuid() not null
		primary key,
	name varchar not null
		unique,
	created_date timestamp with time zone default now() not null,
	registrations_open boolean default false not null
);

create table if not exists role
(
	id varchar default gen_random_uuid() not null
		primary key,
	name varchar not null
		unique,
	can_read_ids character varying[] default '{}'::character varying[] not null,
	can_write_ids character varying[] default '{}'::character varying[] not null,
	features character varying[] default '{}'::character varying[] not null,
	flags character varying[] default '{}'::character varying[] not null,
	match_roles character varying[] default '{}'::character varying[] not null,
	protected boolean default false not null,
	locked boolean default false not null
);

create table if not exists  registration
(
	id varchar default gen_random_uuid() not null
		primary key,
	status varchar default 'pending'::character varying not null,
	role_id varchar not null
		references role,
	data jsonb default '{}'::jsonb not null,
	created_date timestamp with time zone default now() not null,
	reminder_date timestamp with time zone,
	summary varchar,
	search_vector tsvector,
	next_steps varchar,
	summary_concise jsonb,
	modified_date timestamp with time zone default now() not null,
	matched_date timestamp with time zone,
	hints jsonb
);

create table if not exists  groupmemberlink
(
	id varchar default gen_random_uuid() not null
		primary key,
	group_id varchar not null
		references "group"
			on delete cascade,
	member_id varchar not null
		references registration
			on delete cascade
);

INSERT INTO role (id, name, can_read_ids, can_write_ids, features, flags, protected, locked) VALUES
('youngprofessional', 'Young Professional', '{}', '{}', '{}', '{assignment_child,activity_child}', true, false),
('coach', 'Coach and Mentor', '{"mentor", "youngprofessional"}', '{}', '{managepanel,activity_management,assignment_management}', '{assignment_target,activity_target}', true, false)
ON CONFLICT DO NOTHING;

INSERT INTO "group" (id, name, registrations_open) VALUES
('dev_group_1', 'Dev Group Alpha', true),
('dev_group_2', 'Dev Group Beta', true)
ON CONFLICT DO NOTHING;
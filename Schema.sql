create table if not exists public.assignments
(
    project_id  integer not null,
    resource_id integer not null,
    primary key (project_id, resource_id)
);

create table if not exists public.projects
(
    id                serial
        primary key,
    jira_id           varchar(255),
    cr_name           varchar(255)                 not null,
    current_status    enum_projects_current_status not null,
    start_date        date,
    qa_release_date   date,
    uat_release_date  date,
    live_release_date date,
    particulars       text,
    estimated_effort  integer,
    actual_effort     integer,
    "createdAt"       timestamp with time zone     not null,
    "updatedAt"       timestamp with time zone     not null
);


create table if not exists public.resources
(
    id                   serial
        primary key,
    name                 varchar(255) not null,
    team_id              integer
        references public.teams
            on update cascade on delete cascade,
    default_engaged_till date
);

create table if not exists public.teams
(
    id         serial
        primary key,
    team_name  varchar(255) not null,
    manager_id integer
                            references public.resources
                                on update cascade on delete set null
);

create table if not exists public.users
(
    id            serial
        primary key,
    username      varchar(255)             not null
        constraint users_username_key8
            unique
        constraint users_username_key7
            unique
        constraint users_username_key5
            unique
        constraint users_username_key4
            unique
        constraint users_username_key2
            unique
        unique
        constraint users_username_key1
            unique
        constraint users_username_key3
            unique
        constraint users_username_key6
            unique,
    password_hash varchar(255)             not null,
    email         varchar(255),
    role          enum_users_role default 'User'::enum_users_role,
    "createdAt"   timestamp with time zone not null,
    "updatedAt"   timestamp with time zone not null
);
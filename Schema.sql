-- Schema.sql

-- Cleanup existing
DROP TABLE IF EXISTS public.assignments CASCADE;
DROP TABLE IF EXISTS public.project_activities CASCADE;
DROP TABLE IF EXISTS public.projects CASCADE;
DROP TABLE IF EXISTS public.resources CASCADE;
DROP TABLE IF EXISTS public.teams CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

DROP TYPE IF EXISTS enum_projects_current_status CASCADE;
DROP TYPE IF EXISTS enum_users_role CASCADE;

-- Create Types
CREATE TYPE enum_projects_current_status AS ENUM ('SRS Grooming', 'Dev Ongoing', 'QA Ongoing', 'Live');
CREATE TYPE enum_users_role AS ENUM ('Admin', 'User');

-- Create Tables
CREATE TABLE public.projects (
    id SERIAL PRIMARY KEY,
    jira_id VARCHAR(255),
    cr_name VARCHAR(255) NOT NULL,
    current_status enum_projects_current_status NOT NULL,
    start_date DATE,
    qa_release_date DATE,
    uat_release_date DATE,
    live_release_date DATE,
    particulars TEXT,
    estimated_effort INTEGER,
    actual_effort INTEGER,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE public.users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role enum_users_role DEFAULT 'User'::enum_users_role,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE public.teams (
    id SERIAL PRIMARY KEY,
    team_name VARCHAR(255) NOT NULL,
    manager_id INTEGER
);

CREATE TABLE public.resources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    team_id INTEGER REFERENCES public.teams(id) ON UPDATE CASCADE ON DELETE CASCADE,
    default_engaged_till DATE
);

-- Circular dependency: Add manager_id reference to teams after resources table exists
ALTER TABLE public.teams ADD CONSTRAINT FK_teams_manager FOREIGN KEY (manager_id) REFERENCES public.resources(id) ON UPDATE CASCADE ON DELETE SET NULL;

CREATE TABLE public.assignments (
    project_id INTEGER NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    resource_id INTEGER NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, resource_id)
);

CREATE TABLE public.project_activities (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    project_id INTEGER NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL
);
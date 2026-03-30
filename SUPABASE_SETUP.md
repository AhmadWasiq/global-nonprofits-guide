# Supabase Setup for Global Nonprofits Guide

This document provides instructions for setting up Supabase for the Global Nonprofits Guide application.

## Prerequisites

- A Supabase account (sign up at [supabase.com](https://supabase.com))
- Node.js and npm installed

## Setup Steps

### 1. Create a Supabase Project

1. Log in to your Supabase account
2. Click "New Project"
3. Enter a name for your project (e.g., "global-nonprofits-guide")
4. Set a secure database password
5. Choose a region closest to your users
6. Click "Create new project"

### 2. Get Your Supabase Credentials

Once your project is created:

1. Go to the project dashboard
2. Click on the "Settings" icon (gear icon) in the sidebar
3. Click on "API" in the settings menu
4. Copy the following values:
   - Project URL (e.g., `https://abcdefghijklmnopqrst.supabase.co`)
   - `anon` public key
   - `service_role` key (keep this secure!)

### 3. Set Up Environment Variables

1. Create a `.env.local` file in the root of your project
2. Add the following environment variables:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
\`\`\`

### 4. Set Up the Database Schema

1. Go to the "SQL Editor" in your Supabase dashboard
2. Create a new query
3. Copy the contents of `scripts/setup-database.sql` from this project
4. Run the SQL query to create the necessary tables and indexes

### 5. Set Up Authentication

1. Go to "Authentication" > "Providers" in your Supabase dashboard
2. Enable "Email" provider
3. Configure any additional providers as needed (Google, GitHub, etc.)
4. Go to "Authentication" > "URL Configuration"
5. Set the Site URL to your application's URL (e.g., `http://localhost:3000` for development)
6. Add any additional redirect URLs as needed

### 6. Create an Admin User

1. Go to "Authentication" > "Users" in your Supabase dashboard
2. Click "Invite user"
3. Enter the admin email address (e.g., `admin@globalnonprofitsguide.org`)
4. After the user is created, go to the SQL Editor and run:

\`\`\`sql
UPDATE auth.users
SET role = 'admin'
WHERE email = 'admin@globalnonprofitsguide.org';
\`\`\`

### 7. Set Up Row Level Security (RLS)

For production environments, you should set up Row Level Security policies to protect your data. Here's an example for the `countries` table:

\`\`\`sql
-- Enable RLS
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow public read access" ON public.countries
  FOR SELECT USING (true);

CREATE POLICY "Allow admin insert access" ON public.countries
  FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Allow admin update access" ON public.countries
  FOR UPDATE USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Allow admin delete access" ON public.countries
  FOR DELETE USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));
\`\`\`

Repeat similar policies for other tables as needed.

## Testing the Setup

1. Start your Next.js application:

\`\`\`bash
npm run dev
\`\`\`

2. Navigate to `http://localhost:3000/admin/login`
3. Log in with the admin credentials you created
4. Verify that you can access the admin dashboard and perform CRUD operations

## Troubleshooting

- **Authentication Issues**: Make sure your environment variables are correctly set and that you've configured the Site URL in Supabase.
- **Database Access Issues**: Check that your RLS policies are correctly set up and that your user has the appropriate role.
- **API Errors**: Verify that you're using the correct Supabase client for server vs. client components.

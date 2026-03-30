-- Create tables for the Global Nonprofits Guide application

-- Enable the pgvector extension for vector operations
CREATE EXTENSION IF NOT EXISTS vector;

-- Create storage bucket for documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT DO NOTHING;

-- Create RLS policies for the documents bucket
CREATE POLICY "Allow public read access" ON storage.objects FOR SELECT USING (bucket_id = 'documents');
CREATE POLICY "Allow authenticated uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated updates" ON storage.objects FOR UPDATE USING (bucket_id = 'documents' AND auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated deletes" ON storage.objects FOR DELETE USING (bucket_id = 'documents' AND auth.role() = 'authenticated');

-- Users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Countries table
CREATE TABLE IF NOT EXISTS public.countries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Entity types table
CREATE TABLE IF NOT EXISTS public.entity_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(name, country_id)
);

-- Lawyers table
CREATE TABLE IF NOT EXISTS public.lawyers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  specialization TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Warnings table
CREATE TABLE IF NOT EXISTS public.warnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  entity_type_id UUID REFERENCES public.entity_types(id) ON DELETE SET NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reports table for RAG system
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  filename TEXT NOT NULL,
  content TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  file_path TEXT, -- Path to original file in storage
  upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Document chunks table for vector storage
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(3072), -- Updated for text-embedding-3-large
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Queries table to log user interactions
CREATE TABLE IF NOT EXISTS public.queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  query_text TEXT NOT NULL,
  query_type TEXT NOT NULL DEFAULT 'web_search' CHECK (query_type IN ('web_search', 'rag')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_countries_name ON public.countries(name);
CREATE INDEX IF NOT EXISTS idx_entity_types_country_id ON public.entity_types(country_id);
CREATE INDEX IF NOT EXISTS idx_lawyers_country_id ON public.lawyers(country_id);
CREATE INDEX IF NOT EXISTS idx_warnings_country_id ON public.warnings(country_id);
CREATE INDEX IF NOT EXISTS idx_warnings_entity_type_id ON public.warnings(entity_type_id);
CREATE INDEX IF NOT EXISTS idx_queries_user_id ON public.queries(user_id);
CREATE INDEX IF NOT EXISTS idx_queries_created_at ON public.queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_upload_date ON public.reports(upload_date DESC);
CREATE INDEX IF NOT EXISTS idx_document_chunks_report_id ON public.document_chunks(report_id);

-- Create vector similarity search index (requires pgvector extension)
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
ON public.document_chunks USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Function to search document chunks by similarity
CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(3072), -- Updated for text-embedding-3-large
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    document_chunks.id,
    document_chunks.content,
    document_chunks.metadata,
    1 - (document_chunks.embedding <=> query_embedding) AS similarity
  FROM document_chunks
  WHERE 1 - (document_chunks.embedding <=> query_embedding) > match_threshold
  ORDER BY document_chunks.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Insert sample data for testing
INSERT INTO public.countries (name, code, region)
VALUES 
  ('United States', 'US', 'North America'),
  ('Canada', 'CA', 'North America'),
  ('United Kingdom', 'UK', 'Europe'),
  ('Australia', 'AU', 'Oceania'),
  ('France', 'FR', 'Europe'),
  ('Germany', 'DE', 'Europe')
ON CONFLICT (code) DO NOTHING;

-- Create admin users
INSERT INTO public.users (email, role)
VALUES 
  ('admin@globalnonprofitsguide.org', 'admin'),
  ('wasiqshairzad444@gmail.com', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Alternative: If you want to use the auth.users UUID as the primary key
-- This links your custom users table with Supabase Auth users
INSERT INTO public.users (id, email, role)
SELECT 
  auth.users.id,
  auth.users.email,
  'admin'
FROM auth.users 
WHERE auth.users.email IN ('wasiqshairzad444@gmail.com', 'admin@globalnonprofitsguide.org')
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- Add file_path column if it doesn't exist (for existing installations)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='reports' AND column_name='file_path') THEN
        ALTER TABLE reports ADD COLUMN file_path TEXT;
    END IF;
END $$;

-- Update queries table to track search modes
CREATE TABLE IF NOT EXISTS queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query_text TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  query_type TEXT DEFAULT 'web_search' CHECK (query_type IN ('web_search', 'rag')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add query_type column if it doesn't exist (for existing installations)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='queries' AND column_name='query_type') THEN
        ALTER TABLE queries ADD COLUMN query_type TEXT DEFAULT 'web_search' CHECK (query_type IN ('web_search', 'rag'));
    END IF;
END $$;

-- Create indexes for queries
CREATE INDEX IF NOT EXISTS idx_queries_user_id ON queries(user_id);
CREATE INDEX IF NOT EXISTS idx_queries_created_at ON queries(created_at);
CREATE INDEX IF NOT EXISTS idx_queries_type ON queries(query_type);

-- Set up row level security
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE queries ENABLE ROW LEVEL SECURITY;

-- RLS policies for reports (allow all authenticated users to read, only allow uploads by authenticated users)
CREATE POLICY "Anyone can view reports" ON reports FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reports" ON reports FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update their reports" ON reports FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete their reports" ON reports FOR DELETE USING (auth.role() = 'authenticated');

-- RLS policies for document_chunks (follow reports permissions)
CREATE POLICY "Anyone can view document chunks" ON document_chunks FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert document chunks" ON document_chunks FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update document chunks" ON document_chunks FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete document chunks" ON document_chunks FOR DELETE USING (auth.role() = 'authenticated');

-- RLS policies for queries
CREATE POLICY "Users can view their own queries" ON queries FOR SELECT USING (auth.uid() = user_id OR auth.role() = 'service_role');
CREATE POLICY "Anyone can insert queries" ON queries FOR INSERT WITH CHECK (true);

-- Update timestamps trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

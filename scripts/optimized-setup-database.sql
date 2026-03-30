-- ================================================================
-- OPTIMIZED DATABASE SETUP: 1800 dimensions + better thresholds
-- ================================================================

-- Step 1: Clean slate
DROP TABLE IF EXISTS document_chunks CASCADE;
DROP TABLE IF EXISTS reports CASCADE; 
DROP TABLE IF EXISTS queries CASCADE;
DROP FUNCTION IF EXISTS search_document_chunks CASCADE;

-- Step 2: Enable required extensions
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 3: Create Reports table
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  filename TEXT NOT NULL,
  content TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  file_path TEXT,
  upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  uploaded_by UUID,
  status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Create Document chunks with OPTIMIZED 1800 dimensions
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1800), -- OPTIMIZED: 1800 dimensions for better performance
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 5: Create Queries table
CREATE TABLE IF NOT EXISTS public.queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  query_text TEXT NOT NULL,
  query_type TEXT NOT NULL DEFAULT 'web_search' CHECK (query_type IN ('web_search', 'rag')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 6: Create indexes
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_document_chunks_report_id ON public.document_chunks(report_id);
CREATE INDEX IF NOT EXISTS idx_queries_type ON public.queries(query_type);

-- Step 7: Create OPTIMIZED vector index (1800 dimensions)
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
ON public.document_chunks USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Step 8: Create OPTIMIZED search function
CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(1800), -- OPTIMIZED: 1800 dimensions
  match_threshold float DEFAULT 0.5, -- OPTIMIZED: Lower threshold for better recall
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

-- Step 9: Create trigger for timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column(); 
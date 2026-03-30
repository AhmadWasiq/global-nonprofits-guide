-- ================================================================
-- FIX: Update database schema to match 1536 dimensions
-- ================================================================

-- Step 1: Drop existing table and function
DROP TABLE IF EXISTS document_chunks CASCADE;
DROP FUNCTION IF EXISTS search_document_chunks CASCADE;

-- Step 2: Recreate table with 1536 dimensions
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536), -- FIXED: Match code dimensions
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 3: Create indexes
CREATE INDEX IF NOT EXISTS idx_document_chunks_report_id ON public.document_chunks(report_id);

-- Create vector similarity search index
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
ON public.document_chunks USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Step 4: Create function with 1536 dimensions
CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(1536), -- FIXED: Match code dimensions
  match_threshold float DEFAULT 0.3,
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
    dc.id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM document_chunks dc
  WHERE (1 - (dc.embedding <=> query_embedding)) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Step 5: Set up RLS policies
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view document chunks" ON document_chunks FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert document chunks" ON document_chunks FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update document chunks" ON document_chunks FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete document chunks" ON document_chunks FOR DELETE USING (auth.role() = 'authenticated');

-- Grant permissions
GRANT ALL ON document_chunks TO anon, authenticated; 
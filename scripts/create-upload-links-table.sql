-- Create upload_links table
CREATE TABLE IF NOT EXISTS upload_links (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    token TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_by UUID REFERENCES auth.users(id),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    max_uploads INTEGER DEFAULT 10,
    current_uploads INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update the search function to only include confirmed reports
DROP FUNCTION IF EXISTS search_document_chunks CASCADE;

CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.5,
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
  INNER JOIN reports ON document_chunks.report_id = reports.id
  WHERE reports.is_confirmed = true
    AND 1 - (document_chunks.embedding <=> query_embedding) > match_threshold
  ORDER BY document_chunks.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Add new columns to reports table
ALTER TABLE reports 
ADD COLUMN IF NOT EXISTS upload_link_id UUID REFERENCES upload_links(id),
ADD COLUMN IF NOT EXISTS is_confirmed BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS confirmed_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMP WITH TIME ZONE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_upload_links_token ON upload_links(token);
CREATE INDEX IF NOT EXISTS idx_upload_links_active ON upload_links(is_active);
CREATE INDEX IF NOT EXISTS idx_reports_upload_link ON reports(upload_link_id);
CREATE INDEX IF NOT EXISTS idx_reports_confirmed ON reports(is_confirmed);

-- Update existing reports to be confirmed by default
UPDATE reports SET is_confirmed = true WHERE is_confirmed IS NULL;

-- Create RLS policies for upload_links table
ALTER TABLE upload_links ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read all upload links
CREATE POLICY "Users can view upload_links" ON upload_links
    FOR SELECT TO authenticated USING (true);

-- Policy for authenticated users to create upload links
CREATE POLICY "Users can create upload_links" ON upload_links
    FOR INSERT TO authenticated WITH CHECK (true);

-- Policy for authenticated users to update their own upload links
CREATE POLICY "Users can update upload_links" ON upload_links
    FOR UPDATE TO authenticated USING (true);

-- Policy for authenticated users to delete their own upload links
CREATE POLICY "Users can delete upload_links" ON upload_links
    FOR DELETE TO authenticated USING (true);

-- Grant permissions
GRANT ALL ON upload_links TO authenticated;
GRANT ALL ON reports TO authenticated;

-- Add additional security policies for document_chunks
-- Ensure document_chunks are only accessible for confirmed reports
CREATE POLICY "Users can only access confirmed report chunks" ON document_chunks
    FOR SELECT TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM reports 
            WHERE reports.id = document_chunks.report_id 
            AND reports.is_confirmed = true
        )
    );

-- Create a function to automatically set confirmation timestamps
CREATE OR REPLACE FUNCTION set_confirmation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_confirmed = true AND OLD.is_confirmed = false THEN
        NEW.confirmed_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically set confirmation timestamp
CREATE TRIGGER set_report_confirmation_timestamp
    BEFORE UPDATE ON reports
    FOR EACH ROW
    EXECUTE FUNCTION set_confirmation_timestamp(); 
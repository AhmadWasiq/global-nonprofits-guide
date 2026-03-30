# RAG System Setup Guide

This guide explains how to set up the RAG (Retrieval-Augmented Generation) system for the Global Nonprofits Guide project.

## Prerequisites

1. OpenAI API account and API key
2. Supabase project with pgvector extension enabled
3. The required packages (already installed via package.json)

## Setup Steps

### 1. Get Your OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/) and create an account
2. Go to the API section and generate an API key
3. Copy your API key for the next step

### 2. Configure Environment Variables

Add the following to your `.env.local` file:

```env
# Existing variables
PERPLEXITY_API_KEY=your-perplexity-api-key-here

# New for RAG system
OPENAI_API_KEY=your-openai-api-key-here
```

### 3. Database Setup

#### Enable pgvector Extension

Run this SQL command in your Supabase SQL editor:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

#### Run Database Migration

Execute the updated `scripts/setup-database.sql` file in your Supabase SQL editor. This will:

- Create the `reports` table for storing uploaded documents
- Create the `document_chunks` table for vector storage
- Add the `search_document_chunks` function for similarity search
- Update the `queries` table to track search mode

### 4. Features Implemented

#### 🔄 **Dual Mode Chat Interface**
- **Web Search Mode**: Uses Perplexity AI for real-time web search
- **GNG Database Mode**: Searches through uploaded documents using RAG
- Smooth toggle animation between modes

#### 📄 **Document Upload System**
- Admin interface for uploading PDF, TXT, and DOCX files
- Automatic text extraction and processing
- Document chunking with overlap for better retrieval
- Vector embedding generation using OpenAI's text-embedding-3-large

#### 🔍 **Vector Similarity Search**
- PostgreSQL function for efficient similarity search
- Configurable similarity threshold and result count
- Context-aware document retrieval

#### 🤖 **RAG Response Generation**
- Uses OpenAI GPT-4o-mini for response generation
- Context-aware responses based on retrieved documents
- Source citations from document chunks

#### 📊 **Admin Management**
- Upload progress tracking
- Document status monitoring (processing/completed/failed)
- Document deletion with cleanup of associated chunks
- Analytics tracking for both search modes

### 5. Usage

#### For Administrators:

1. **Upload Documents**: 
   - Navigate to `/admin/reports`
   - Upload PDF, TXT, or DOCX files (max 10MB)
   - Monitor processing status

2. **Manage Documents**:
   - View all uploaded reports
   - Delete outdated documents
   - Monitor processing status

#### For Users:

1. **Web Search Mode** (default):
   - Get real-time information from the web
   - Receives citations from external sources
   - Best for current events and general questions

2. **GNG Database Mode**:
   - Search through uploaded documents
   - Get responses based on your organization's knowledge base
   - Best for organization-specific information

### 6. Technical Details

#### Vector Embeddings
- **Model**: text-embedding-3-large (3072 dimensions)
- **Chunk Size**: 1000 characters with 200 character overlap
- **Similarity Function**: Cosine similarity
- **Index**: IVFFlat for efficient similarity search

#### Performance Optimizations
- Background document processing
- Streaming responses for both modes
- Efficient vector indexing
- Proper database indexes for fast queries

#### Cost Considerations

**OpenAI API Pricing**:
- **Embeddings**: $0.13 per 1M tokens (text-embedding-3-large)
- **Chat Completions**: $0.00015 per 1K input tokens, $0.0006 per 1K output tokens (gpt-4o-mini)

**Estimated costs for a typical document**:
- 10-page document (~5000 words): ~$0.001 for embeddings
- User query with response: ~$0.0001-0.001 per interaction

### 7. Security Features

- File type validation (PDF, TXT, DOCX only)
- File size limits (10MB maximum)
- Content length validation
- Admin-only access to upload functionality
- Secure file processing with error handling

### 8. Monitoring and Analytics

- Query logging with search mode tracking
- Document processing status monitoring
- Error logging and graceful fallbacks
- Usage analytics in admin dashboard

### 9. Troubleshooting

#### Common Issues:

1. **"No relevant documents found"**:
   - Check if documents are uploaded in admin panel
   - Verify documents are in "completed" status
   - Try rephrasing your query

2. **Upload failures**:
   - Ensure file is under 10MB
   - Check file format (PDF, TXT, DOCX only)
   - Verify document contains readable text

3. **Processing stuck**:
   - Check OpenAI API key configuration
   - Verify database connectivity
   - Check server logs for errors

#### Debug Commands:

```sql
-- Check uploaded reports
SELECT title, status, created_at FROM reports ORDER BY created_at DESC;

-- Check document chunks
SELECT COUNT(*) as chunk_count, report_id FROM document_chunks GROUP BY report_id;

-- Check query analytics
SELECT query_type, COUNT(*) as count FROM queries GROUP BY query_type;
```

### 10. Future Enhancements

Potential improvements to consider:

- **Multi-language support** for document processing
- **Advanced file formats** (Excel, PowerPoint)
- **Semantic search improvements** with metadata filtering
- **Document versioning** and update tracking
- **Batch document upload** functionality
- **Export/import** of knowledge base

## Support

For issues or questions about the RAG system:
1. Check the troubleshooting section above
2. Review server logs for error messages
3. Verify environment variables are correctly set
4. Ensure database migrations have been applied 
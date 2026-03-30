import { OpenAI } from "openai"
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter"
import { getSupabaseServer } from "@/lib/supabase/server"
// Import pdf-parse dynamically to avoid module loading issues
import * as mammoth from 'mammoth'

// OpenAI client for embeddings
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// OpenRouter client for text generation with Gemini 2.5 Pro
const gemini = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:3000",
    "X-Title": process.env.OPENROUTER_SITE_NAME || "Global Nonprofits Guide",
  },
})

// Text splitter configuration - optimized for better factual retrieval
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,  // Smaller chunks for better factual coverage
  chunkOverlap: 250, // More overlap to prevent splitting key facts
})

export interface DocumentChunk {
  id: string
  content: string
  metadata: Record<string, any>
  similarity?: number
}

export interface ProcessedDocument {
  reportId: string
  chunks: number
  status: 'completed' | 'failed'
  error?: string
}

/**
 * Extract text content from different file types
 */
// Function to sanitize text content for safe database storage
function sanitizeText(text: string): string {
  return text
    // Remove null bytes and other control characters except newlines and tabs
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Replace problematic Unicode escape sequences
    .replace(/\\u[0-9a-fA-F]{4}/g, '')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    // Trim excessive whitespace
    .trim()
}

export async function extractTextFromFile(
  buffer: Buffer,
  fileType: string,
  filename: string
): Promise<string> {
  console.log(`Extracting text from ${filename}, type: ${fileType}, size: ${buffer.length} bytes`)
  
  try {
    let rawText: string
    
    switch (fileType) {
      case 'application/pdf':
        console.log('Parsing PDF file using pdfreader...')
        try {
          console.log(`PDF buffer size: ${buffer.length} bytes`)
          
          // Import pdfreader
          const PdfReader = require('pdfreader').PdfReader
          
          // Create a promise to handle the async PDF reading
          const extractedText = await new Promise<string>((resolve, reject) => {
            let fullText = ''
            let currentY = 0
            let lines: { [key: number]: string } = {}
            
            new PdfReader().parseBuffer(buffer, (err: any, item: any) => {
              if (err) {
                console.error('PDFReader error:', err)
                reject(err)
                return
              }
              
              if (!item) {
                // End of document - combine all lines
                const sortedLines = Object.keys(lines)
                  .map(Number)
                  .sort((a, b) => a - b)
                  .map(y => lines[y])
                  .join('\n')
                
                resolve(sortedLines.trim())
                return
              }
              
              if (item.text) {
                // Group text by Y coordinate to maintain line structure
                const y = Math.round(item.y * 100) // Round to avoid floating point issues
                if (!lines[y]) {
                  lines[y] = ''
                }
                lines[y] += item.text + ' '
              }
            })
          })
          
          rawText = extractedText
          console.log(`PDF processed successfully, extracted ${rawText.length} characters`)
          
          // Additional validation
          if (!rawText || rawText.trim().length === 0) {
            throw new Error('PDF appears to contain no readable text content. This might be a scanned document or image-based PDF.')
          }
          
        } catch (pdfError: any) {
          console.error('PDF parsing failed:', pdfError)
          console.error('Error details:', pdfError?.message)
          
          // More specific error handling
          if (pdfError instanceof Error) {
            if (pdfError.message.includes('Invalid PDF') || pdfError.message.includes('not a PDF')) {
              throw new Error('The uploaded file does not appear to be a valid PDF document.')
            } else if (pdfError.message.includes('password') || pdfError.message.includes('encrypted')) {
              throw new Error('This PDF is password-protected. Please remove the password protection and try again.')
            } else if (pdfError.message.includes('no readable text')) {
              throw new Error('This PDF contains no readable text. It might be a scanned document. Please use OCR software to convert it to text or upload as a text file.')
            }
          }
          
          throw new Error(`Failed to parse PDF: ${pdfError instanceof Error ? pdfError.message : 'Unknown PDF error'}. Please ensure the PDF contains readable text content.`)
        }
        break
      
      case 'text/plain':
        rawText = buffer.toString('utf-8')
        console.log(`Text file processed, length: ${rawText.length}`)
        break
      
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        console.log('Parsing DOCX file...')
        try {
          const result = await mammoth.extractRawText({ buffer })
          rawText = result.value
          
          // Log any conversion messages/warnings
          if (result.messages && result.messages.length > 0) {
            console.log('DOCX conversion messages:', result.messages.map(m => m.message).join(', '))
          }
          
          console.log(`DOCX processed successfully, extracted ${rawText.length} characters`)
        } catch (docxError) {
          console.error('DOCX parsing failed:', docxError)
          throw new Error(`Failed to parse DOCX: ${docxError instanceof Error ? docxError.message : 'Unknown DOCX error'}. Please ensure the file is a valid Word document.`)
        }
        break
      
      default:
        throw new Error(`Unsupported file type: ${fileType}. Supported formats: PDF, TXT, DOCX`)
    }
    
    // Validate extracted text
    if (!rawText || rawText.trim().length === 0) {
      throw new Error(`No readable text found in ${filename}. The file may be empty, corrupted, or contain only images/graphics.`)
    }
    
    // Sanitize the extracted text
    const sanitizedText = sanitizeText(rawText)
    console.log(`Text sanitized, final length: ${sanitizedText.length}`)
    
    if (sanitizedText.length < 50) {
      throw new Error(`File contains insufficient readable text after processing (${sanitizedText.length} characters). Please ensure the document contains meaningful textual content.`)
    }
    
    return sanitizedText
    
  } catch (error) {
    console.error(`Error extracting text from ${filename}:`, error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Failed to extract text from ${filename}: ${errorMessage}`)
  }
}

/**
 * Generate embeddings for text using OpenAI
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-large",
      input: text,
      dimensions: 1536, // Temporarily reverting to match existing document chunks
    })
    
    return response.data[0].embedding
  } catch (error) {
    console.error('Error generating embedding:', error)
    throw new Error('Failed to generate embedding')
  }
}

/**
 * Process a document into chunks and store them with embeddings
 */
export async function processDocument(
  reportId: string,
  content: string,
  metadata: Record<string, any> = {}
): Promise<ProcessedDocument> {
  const supabase = getSupabaseServer()
  
  try {
    // Split the document into chunks
    const chunks = await textSplitter.splitText(content)
    
    // Process chunks in batches to avoid rate limiting
    console.log(`Processing ${chunks.length} chunks in batches...`)
    const batchSize = 3 // Process 3 chunks at a time
    let processedCount = 0

    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize)
      
      const batchPromises = batch.map(async (chunk, batchIndex) => {
        const globalIndex = i + batchIndex
        try {
          // Generate embedding for the chunk
          const embedding = await generateEmbedding(chunk)
          
          // Store the chunk with embedding
          const { error } = await supabase
            .from('document_chunks')
            .insert({
              report_id: reportId,
              chunk_index: globalIndex,
              content: chunk,
              embedding: embedding,
              metadata: {
                ...metadata,
                chunk_length: chunk.length,
                chunk_index: globalIndex,
              },
            })
          
          if (error) {
            console.error(`Error storing chunk ${globalIndex}:`, error)
            throw error
          }
          
          processedCount++
          console.log(`Processed chunk ${processedCount}/${chunks.length}`)
          return globalIndex
        } catch (error) {
          console.error(`Error processing chunk ${globalIndex}:`, error)
          throw error
        }
      })
      
      // Wait for this batch to complete before starting the next
      await Promise.all(batchPromises)
      
      // Add a delay between batches to avoid rate limiting
      if (i + batchSize < chunks.length) {
        console.log(`Waiting before next batch...`)
        await new Promise(resolve => setTimeout(resolve, 2000)) // 2 second delay
      }
    }
    
    // Update report status to completed
    await supabase
      .from('reports')
      .update({ status: 'completed' })
      .eq('id', reportId)
    
    return {
      reportId,
      chunks: chunks.length,
      status: 'completed',
    }
  } catch (error) {
    console.error('Error processing document:', error)
    
    // Update report status to failed
    await supabase
      .from('reports')
      .update({ status: 'failed' })
      .eq('id', reportId)
    
    return {
      reportId,
      chunks: 0,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Search for similar document chunks using vector similarity
 */
export async function searchSimilarChunks(
  query: string,
  limit: number = 5,
  threshold: number = 0.7
): Promise<DocumentChunk[]> {
  const supabase = getSupabaseServer()
  
  try {
    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query)
    
    // For complex queries, also try searching with key terms
    const keyTerms = extractKeyTerms(query)
    console.log(`Searching for query: "${query}" with key terms: ${keyTerms.join(', ')}`)
    
    // Use an extremely lenient threshold for vector search - essentially get all results
    const vectorThreshold = -1.0 // This will get all results since similarity is always > -1
    
    // Search for similar chunks using cosine similarity (only confirmed reports)
    const { data, error } = await supabase.rpc('search_document_chunks', {
      query_embedding: queryEmbedding,
      match_threshold: vectorThreshold,
      match_count: limit * 3, // Get more results to have options
    })
    
    if (error) {
      console.error('Error searching document chunks:', error)
      throw error
    }
    
    // Start with vector search results
    let finalResults = data || []
    console.log(`Vector search with threshold ${vectorThreshold} returned ${finalResults.length} results`)
    
    // If vector search failed, try getting results without similarity filtering
    if (finalResults.length === 0) {
      console.log('Vector search returned 0 results, trying direct query...')
      
      const { data: directResults } = await supabase
        .from('document_chunks')
        .select('id, content, metadata, report_id, reports!inner(is_confirmed)')
        .eq('reports.is_confirmed', true)
        .limit(limit)
      
      if (directResults && directResults.length > 0) {
        console.log(`Direct query found ${directResults.length} results`)
        // Calculate similarity manually for these results
        finalResults = directResults.map(r => ({
          ...r,
          similarity: 0.1 // Assign a low but positive similarity
        }))
      }
    }
    
    // Always try keyword search as well, especially for complex queries
    if (keyTerms.length > 0) {
      console.log(`Performing keyword search for terms: ${keyTerms.join(', ')}`)
      
      // Build keyword search query - search for any of the key terms
      const keywordConditions = keyTerms.map(term => `content ILIKE '%${term.replace(/'/g, "''")}%'`)
      const keywordQuery = keywordConditions.join(' OR ')
      
      const { data: keywordResults } = await supabase
        .from('document_chunks')
        .select('id, content, metadata, report_id, reports!inner(is_confirmed)')
        .eq('reports.is_confirmed', true)
        .or(keywordQuery)
        .limit(limit * 2) // Get more results from keyword search
      
      if (keywordResults && keywordResults.length > 0) {
        console.log(`Keyword search found ${keywordResults.length} additional results`)
        
        // Add keyword results that aren't already in vector results
        const existingIds = new Set(finalResults.map((r: any) => r.id))
        const newResults = keywordResults
          .filter(r => !existingIds.has(r.id))
          .map(r => ({ ...r, similarity: 0.3 })) // Assign moderate similarity score
        
        finalResults = [...finalResults, ...newResults]
        console.log(`Combined search returned ${finalResults.length} total results`)
      }
    }
    
    // If still no results, try a very broad search
    if (finalResults.length === 0) {
      console.log(`No results found, trying broad search...`)
      
      // Try searching for individual words in the query
      const words = query.toLowerCase().split(/\s+/).filter(word => word.length > 3)
      if (words.length > 0) {
        const wordConditions = words.map(word => `content ILIKE '%${word.replace(/'/g, "''")}%'`)
        const wordQuery = wordConditions.join(' OR ')
        
        const { data: wordResults } = await supabase
          .from('document_chunks')
          .select('id, content, metadata, report_id, reports!inner(is_confirmed)')
          .eq('reports.is_confirmed', true)
          .or(wordQuery)
          .limit(limit)
        
        if (wordResults && wordResults.length > 0) {
          console.log(`Broad word search found ${wordResults.length} results`)
          finalResults = wordResults.map(r => ({ ...r, similarity: 0.1 }))
        }
      }
    }
    
    // Sort by similarity and limit results
    finalResults = finalResults
      .sort((a: any, b: any) => (b.similarity || 0) - (a.similarity || 0))
      .slice(0, limit)
    
    if (!finalResults || finalResults.length === 0) {
      console.log(`No results found for query: "${query}"`)
      return []
    }
    
    // Get the chunk IDs to fetch full chunk data with report_id
    const chunkIds = finalResults.map((chunk: any) => chunk.id)
    const { data: fullChunks } = await supabase
      .from('document_chunks')
      .select(`
        id,
        content,
        metadata,
        report_id,
        reports!inner(id, title, filename, is_confirmed)
      `)
      .eq('reports.is_confirmed', true)
      .in('id', chunkIds)
    
    // Enhance chunks with report information and similarity scores
    return finalResults.map((searchResult: any) => {
      const fullChunk = fullChunks?.find(c => c.id === searchResult.id)
      const report = Array.isArray(fullChunk?.reports) ? fullChunk?.reports[0] : fullChunk?.reports
      return {
        id: searchResult.id,
        content: searchResult.content,
        metadata: {
          ...searchResult.metadata,
          report_title: report?.title,
          report_filename: report?.filename,
          report_id: report?.id
        },
        similarity: searchResult.similarity
      }
    })
  } catch (error) {
    console.error('Error in similarity search:', error)
    throw new Error('Failed to search documents')
  }
}

/**
 * Extract key terms from a query for supplemental keyword search
 */
function extractKeyTerms(query: string): string[] {
  // Common nonprofit/legal terms to look for
  const importantTerms = [
    'form 990', '990-ez', '990-n', 'form 990-ez', 'form 990-n',
    '501(c)(3)', '501c3', 'nonprofit', 'tax-exempt', 'charitable',
    'board', 'director', 'governance', 'fiduciary', 'compliance',
    'filing', 'annual', 'report', 'irs', 'tax', 'exemption',
    'donation', 'fundraising', 'solicitation', 'grant'
  ]
  
  const queryLower = query.toLowerCase()
  const foundTerms = importantTerms.filter(term => 
    queryLower.includes(term.toLowerCase())
  )
  
  // Also extract quoted phrases and important words
  const quotedPhrases = query.match(/"([^"]+)"/g)?.map(q => q.slice(1, -1)) || []
  
  // Extract capitalized terms that might be important (like form names)
  const capitalizedTerms = query.match(/\b[A-Z][A-Za-z0-9-()]+\b/g) || []
  
  // Extract form numbers and variations
  const formNumbers = query.match(/\b(990|990-ez|990-n|form\s*990[a-z-]*)\b/gi) || []
  
  // Extract important words (longer than 3 characters, not common words)
  const commonWords = ['the', 'and', 'for', 'are', 'what', 'how', 'when', 'where', 'why', 'with', 'from', 'this', 'that', 'they', 'have', 'been', 'will', 'would', 'could', 'should']
  const words = query.toLowerCase().split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.includes(word))
    .filter(word => /^[a-z0-9-()]+$/i.test(word)) // Only alphanumeric words
  
  return [...new Set([...foundTerms, ...quotedPhrases, ...capitalizedTerms, ...formNumbers, ...words])]
    .filter(term => term.length > 2) // Filter out very short terms
    .slice(0, 10) // Limit to top 10 terms to avoid overly complex queries
}

/**
 * Generate RAG response using retrieved context
 */
export async function generateRAGResponse(
  query: string,
  context: DocumentChunk[]
): Promise<string> {
  try {
    console.log(`Generating RAG response with Gemini 2.5 Pro for query: "${query}"`)
    console.log(`Using ${context.length} context chunks`)
    
    // Prepare context from retrieved chunks
    const contextText = context
      .map((chunk, index) => `Context ${index + 1}:\n${chunk.content}`)
      .join('\n\n')
    
    // Create an enhanced prompt for better handling of complex questions
    const prompt = `You are a nonprofit-legal expert assistant for the Global Nonprofits Guide (GNG). Use ONLY the text provided in the context to answer the user's question. Do not rely on outside knowledge.

<<Context>>
${contextText}
<<End-Context>>

User Question: ${query}

Answer Guidelines:
1. **Relevance Check**: First determine if the provided context contains information relevant to the user's question.
   - If the context does NOT contain relevant information for the question, respond with: "I couldn't find relevant information about this topic in our GNG database. Please try rephrasing your question or check if there are specific reports in our database that might contain this information."
   - If the context is relevant but incomplete, acknowledge what you can answer and note what information is missing.

2. **Format** (only if relevant information is found):
   - Begin with a 1–2 sentence executive summary
   - Follow with a detailed answer that addresses every part of the question
   - Use bullet points or numbered lists for clarity when appropriate
   - End with a brief disclaimer

3. **Source Control**:
   - Base your answer strictly on the provided context
   - If the context contains conflicting information, note the discrepancy
   - Do NOT include inline citation numbers like [1], [2] or reference numbers
   - Do NOT include a separate "Citations" section

4. **Style**:
   - Use clear, professional language suitable for nonprofit organizations
   - Provide comprehensive answers with practical guidance
   - Include direct quotes and examples from the context when helpful
   - Keep responses focused on nonprofit legal and governance matters

5. **Scope**:
   - Do NOT provide individualized legal or tax advice
   - If the question is completely outside nonprofit/legal scope, respond: "This question appears to be outside the scope of nonprofit legal guidance that our GNG database covers."

Disclaimer: This response is for general educational purposes only and does not constitute legal advice.`

    console.log(`Calling Gemini 2.5 Pro via OpenRouter...`)
    const response = await gemini.chat.completions.create({
      model: process.env.OPENROUTER_MODEL || "google/gemini-2.5-pro",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 4000, // Increased for comprehensive responses
      temperature: 0.1,
    })
    
    const generatedResponse = response.choices[0]?.message?.content || "I couldn't generate a response. Please try again."
    console.log(`Gemini response generated successfully, length: ${generatedResponse.length} characters`)
    
    return generatedResponse
  } catch (error) {
    console.error('Error generating RAG response with Gemini:', error)
    
    // Provide more specific error information
    if (error instanceof Error) {
      console.error('Error details:', error.message)
      if (error.message.includes('API key')) {
        throw new Error('OpenRouter API key configuration error. Please check your environment variables.')
      } else if (error.message.includes('model')) {
        throw new Error('Gemini model access error. Please verify your OpenRouter account has access to google/gemini-2.5-pro.')
      }
    }
    
    throw new Error('Failed to generate response with Gemini 2.5 Pro')
  }
} 
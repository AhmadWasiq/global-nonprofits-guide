import { NextRequest, NextResponse } from "next/server"
import { OpenAI } from "openai"
import { getSupabaseServer } from "@/lib/supabase/server"
import { searchSimilarChunks, generateRAGResponse } from "@/lib/services/rag"

const client = new OpenAI({
  apiKey: process.env.PERPLEXITY_API_KEY,
  baseURL: "https://api.perplexity.ai",
})

export async function POST(request: NextRequest) {
  try {
    const { message, userId, searchMode = 'web_search' } = await request.json()

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      )
    }

    // Log the query to Supabase
    const supabase = getSupabaseServer()
    try {
      await supabase.from("queries").insert({
        query_text: message,
        user_id: userId || null,
        query_type: searchMode,
        created_at: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Error logging query:", error)
    }

    // Handle different search modes
    if (searchMode === 'rag') {
      // RAG mode: Search internal documents
      return handleRAGResponse(message)
    } else {
      // Web search mode: Use Perplexity AI
      return handleWebSearchResponse(message)
    }
  } catch (error) {
    console.error("Error in chat API:", error)
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    )
  }
}

async function handleWebSearchResponse(message: string) {
    // Prepare messages for Perplexity AI
    const messages = [
      {
        role: "system" as const,
        content: (
          "You are a nonprofit legal assistant specializing in helping organizations navigate " +
          "nonprofit formation, compliance, and governance across different jurisdictions. " +
          "Provide accurate, helpful guidance with relevant citations and sources. " +
          "Focus on practical advice for nonprofit legal requirements, tax exemptions, " +
          "compliance obligations, and best practices."
        ),
      },
      {
        role: "user" as const,
        content: message,
      },
    ]

    // Call Perplexity AI with streaming
    const response = await client.chat.completions.create({
      model: "sonar-pro",
      messages: messages,
      max_tokens: 2000,
      temperature: 0.1,
      stream: true,
    })

    // Create a readable stream for the response
    const encoder = new TextEncoder()
    let citations: string[] = []
    let usage: any = null

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response) {
            const delta = chunk.choices[0]?.delta?.content
            
            // Store usage info when available
            if (chunk.usage) {
              usage = chunk.usage
            }

            // Store citations if they exist (some chunks may have this property)
            if ('citations' in chunk && chunk.citations) {
              citations = chunk.citations as string[]
            }

            if (delta) {
              const data = JSON.stringify({
                type: 'token',
                content: delta
              })
              controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            }
          }

          // Send final metadata
          const finalData = JSON.stringify({
            type: 'done',
            citations: citations,
            usage: usage
          })
          controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
          
        } catch (error) {
          console.error('Streaming error:', error)
          const errorData = JSON.stringify({
            type: 'error',
            message: 'An error occurred while generating the response.'
          })
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
        } finally {
          controller.close()
        }
      },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}

async function handleRAGResponse(message: string) {
  try {
    console.log(`[RAG] Processing query: "${message}"`)
    
    // Search for relevant document chunks - maximum retrieval for complex queries
    const relevantChunks = await searchSimilarChunks(message, 12, 0.001)
    
    console.log(`[RAG] Search returned ${relevantChunks.length} chunks`)
    if (relevantChunks.length > 0) {
      console.log(`[RAG] First chunk preview: ${relevantChunks[0].content.substring(0, 100)}...`)
    }
    
    if (relevantChunks.length === 0) {
      console.log(`[RAG] No chunks found for query: "${message}"`)
      // No relevant documents found
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          const content = "I couldn't find any relevant information in our GNG database for your question. Please try rephrasing your question or asking about a different topic related to nonprofit guidance."
          
          const data = JSON.stringify({
            type: 'token',
            content: content
          })
          controller.enqueue(encoder.encode(`data: ${data}\n\n`))
          
          const finalData = JSON.stringify({
            type: 'done',
            citations: [],
            usage: null
          })
          controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
          controller.close()
        }
      })
      
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      })
    }

    console.log(`[RAG] Generating response with Gemini for ${relevantChunks.length} chunks`)
    // Generate response using RAG
    const ragResponse = await generateRAGResponse(message, relevantChunks)
    console.log(`[RAG] Generated response length: ${ragResponse.length} characters`)
    
    // Check if the AI response indicates information was not found
    const informationNotFound = ragResponse.toLowerCase().includes('couldn\'t find relevant information about this topic in our gng database') ||
                              ragResponse.toLowerCase().includes('outside the scope of nonprofit legal guidance') ||
                              ragResponse.toLowerCase().includes('information not found in context') ||
                              ragResponse.toLowerCase().includes('outside scope of this assistant') ||
                              ragResponse.toLowerCase().includes('not available in the provided context') ||
                              ragResponse.toLowerCase().includes('i don\'t have information') ||
                              ragResponse.toLowerCase().includes('no information available') ||
                              ragResponse.toLowerCase().includes('cannot find') ||
                              ragResponse.toLowerCase().includes('not found in our database') ||
                              ragResponse.toLowerCase().includes('no relevant information')
    
    let citations: any[] = []
    
    // Only create citations if the AI actually found and used relevant information
    if (!informationNotFound) {
      // Create deduplicated citations from the chunks with proper source information
      const citationMap = new Map<string, {
        text: string
        url: string | null
        type: string
        chunks: string[]
      }>()
      
      relevantChunks.forEach((chunk) => {
        const reportId = chunk.metadata?.report_id
        const reportTitle = chunk.metadata?.report_title || 'Document'
        const reportFilename = chunk.metadata?.report_filename || 'Unknown'
        const fileType = chunk.metadata?.file_type
        
        if (reportId) {
          const key = reportId
          if (!citationMap.has(key)) {
            // Choose URL based on file type
            let url: string
            if (fileType === 'text/plain') {
              // For TXT files, use a viewer page
              url = `/text-viewer/${reportId}`
            } else {
              // For PDF/DOCX, use direct download
              url = `/api/documents/${reportId}/download`
            }
            
            citationMap.set(key, {
              text: `${reportTitle} (${reportFilename})`,
              url: url,
              type: 'document',
              chunks: [chunk.id]
            })
          } else {
            // Add chunk ID to existing citation
            citationMap.get(key)!.chunks.push(chunk.id)
          }
        }
      })
      
      // Convert map to array of citations
      citations = Array.from(citationMap.values()).map(citation => ({
        text: citation.text,
        url: citation.url,
        type: citation.type
      }))
      
      console.log(`[RAG] Including ${citations.length} citations since information was found`)
    } else {
      console.log(`[RAG] No citations included - information not found in context`)
    }

    // Stream the response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        // Send the complete response as tokens (simulating streaming)
        const words = ragResponse.split(' ')
        let currentIndex = 0
        
        const sendNextChunk = () => {
          if (currentIndex < words.length) {
            const chunk = words[currentIndex] + ' '
            const data = JSON.stringify({
              type: 'token',
              content: chunk
            })
            controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            currentIndex++
            setTimeout(sendNextChunk, 50) // Simulate streaming delay
          } else {
            // Send final metadata
            const finalData = JSON.stringify({
              type: 'done',
              citations: citations,
              usage: null
            })
            controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
            controller.close()
          }
        }
        
        sendNextChunk()
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })

  } catch (error) {
    console.error('[RAG] Error in handleRAGResponse:', error)
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        const errorData = JSON.stringify({
          type: 'error',
          message: 'An error occurred while searching our database. Please try again.'
        })
        controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
        controller.close()
      }
    })
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  }
} 
import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { extractTextFromFile, processDocument } from "@/lib/services/rag"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const title = formData.get('title') as string
    const userId = formData.get('userId') as string

    if (!file || !title) {
      return NextResponse.json(
        { error: "File and title are required" },
        { status: 400 }
      )
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload PDF, TXT, or DOCX files." },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())
    const supabase = getSupabaseServer()

    // Store original file in Supabase Storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = `reports/${fileName}`

    console.log(`Uploading original file to storage: ${filePath}`)
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      return NextResponse.json(
        { error: `Failed to store file: ${uploadError.message}` },
        { status: 500 }
      )
    }

    // Extract text content
    let content: string
    try {
      console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`)
      content = await extractTextFromFile(buffer, file.type, file.name)
      console.log(`Text extraction successful, content length: ${content.length}`)
    } catch (error) {
      console.error('Error extracting text:', error)
      // Clean up uploaded file if text extraction fails
      await supabase.storage.from('documents').remove([filePath])
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      return NextResponse.json(
        { error: `Failed to extract text from file: ${errorMessage}` },
        { status: 400 }
      )
    }

    // Validate content
    if (!content || content.trim().length === 0) {
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath])
      
      return NextResponse.json(
        { error: "No readable text found in the document" },
        { status: 400 }
      )
    }

    // Save report to database with file storage path
    console.log('Report data to insert:', {
      title: title.trim(),
      filename: file.name,
      content: `${content.length} characters`,
      file_size: file.size,
      file_type: file.type,
      file_path: filePath,
      uploaded_by: userId || null,
      status: 'processing'
    })

    // Validate userId - must be a valid UUID or null
    let validUserId: string | null = null
    if (userId && userId.trim() !== '' && userId !== 'anonymous-admin') {
      // Check if it's a valid UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      if (uuidRegex.test(userId.trim())) {
        validUserId = userId.trim()
      } else {
        console.warn(`Invalid userId format: ${userId}, setting to null`)
      }
    }

    const { data: report, error: dbError } = await supabase
      .from('reports')
      .insert({
        title: title.trim(),
        filename: file.name,
        content: content,
        file_size: file.size,
        file_type: file.type,
        file_path: filePath, // Store the storage path
        uploaded_by: validUserId,
        status: 'processing'
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database error details:', dbError)
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath])
      
      return NextResponse.json(
        { error: `Failed to save report to database: ${dbError.message || dbError.code || 'Unknown error'}` },
        { status: 500 }
      )
    }

    console.log('Report saved successfully:', report.id)

    // Process document in background (split into chunks and generate embeddings)
    try {
      const result = await processDocument(report.id, content, {
        report_id: report.id,
        report_title: title.trim(),
        report_filename: file.name,
        file_type: file.type,
        file_path: filePath
      })
      
      console.log(`Document processing completed: ${result.chunks} chunks created`)
      
      // Update status to completed
      await supabase
        .from('reports')
        .update({ status: 'completed' })
        .eq('id', report.id)
        
    } catch (error) {
      console.error('Error processing document:', error)
      
      // Update status to failed
      await supabase
        .from('reports')
        .update({ status: 'failed' })
        .eq('id', report.id)
    }

    return NextResponse.json({
      message: "Report uploaded and processed successfully",
      reportId: report.id,
      title: title.trim(),
      filename: file.name,
      size: file.size
    })

  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
} 
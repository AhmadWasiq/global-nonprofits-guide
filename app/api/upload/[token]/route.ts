import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { extractTextFromFile, processDocument } from "@/lib/services/rag"

export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const token = params.token

    if (!token) {
      return NextResponse.json(
        { error: "Token is required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // Verify token and get upload link details
    const { data: uploadLink, error } = await supabase
      .from('upload_links')
      .select('*')
      .eq('token', token)
      .eq('is_active', true)
      .single()

    if (error || !uploadLink) {
      return NextResponse.json(
        { error: "Invalid or expired upload link" },
        { status: 404 }
      )
    }

    // Check if link has expired
    if (new Date(uploadLink.expires_at) < new Date()) {
      return NextResponse.json(
        { error: "Upload link has expired" },
        { status: 410 }
      )
    }

    // Check if max uploads reached
    if (uploadLink.current_uploads >= uploadLink.max_uploads) {
      return NextResponse.json(
        { error: "Maximum number of uploads reached for this link" },
        { status: 429 }
      )
    }

    return NextResponse.json({
      uploadLink: {
        id: uploadLink.id,
        title: uploadLink.title,
        description: uploadLink.description,
        maxUploads: uploadLink.max_uploads,
        currentUploads: uploadLink.current_uploads,
        expiresAt: uploadLink.expires_at
      }
    })

  } catch (error) {
    console.error("Error verifying upload token:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const token = params.token
    const formData = await request.formData()
    const file = formData.get('file') as File
    const title = formData.get('title') as string

    if (!token || !file || !title) {
      return NextResponse.json(
        { error: "Token, file, and title are required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // Verify token and get upload link details
    const { data: uploadLink, error: linkError } = await supabase
      .from('upload_links')
      .select('*')
      .eq('token', token)
      .eq('is_active', true)
      .single()

    if (linkError || !uploadLink) {
      return NextResponse.json(
        { error: "Invalid or expired upload link" },
        { status: 404 }
      )
    }

    // Check if link has expired
    if (new Date(uploadLink.expires_at) < new Date()) {
      return NextResponse.json(
        { error: "Upload link has expired" },
        { status: 410 }
      )
    }

    // Check if max uploads reached
    if (uploadLink.current_uploads >= uploadLink.max_uploads) {
      return NextResponse.json(
        { error: "Maximum number of uploads reached for this link" },
        { status: 429 }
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

    // Store original file in Supabase Storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = `reports/uploads/${fileName}`

    console.log(`Uploading file from token ${token}: ${filePath}`)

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

    // Save report to database with upload link reference
    const { data: report, error: dbError } = await supabase
      .from('reports')
      .insert({
        title: title.trim(),
        filename: file.name,
        content: content,
        file_size: file.size,
        file_type: file.type,
        file_path: filePath,
        upload_link_id: uploadLink.id,
        uploaded_by: null, // External upload, no user ID
        is_confirmed: false, // Requires admin confirmation
        status: 'processing'
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database error details:', dbError)
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath])
      
      return NextResponse.json(
        { error: `Failed to save report to database: ${dbError.message}` },
        { status: 500 }
      )
    }

    // Update upload link current_uploads count
    await supabase
      .from('upload_links')
      .update({ 
        current_uploads: uploadLink.current_uploads + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', uploadLink.id)

    // Process document in background (split into chunks and generate embeddings)
    // Note: Document will only be searchable after admin confirmation
    try {
      const result = await processDocument(report.id, content, {
        report_id: report.id,
        report_title: title.trim(),
        report_filename: file.name,
        file_type: file.type,
        file_path: filePath,
        upload_link_id: uploadLink.id,
        requires_confirmation: true
      })
      
      console.log(`Document processing completed: ${result.chunks} chunks created`)
      
      // Update status to completed (but still needs confirmation)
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
      message: "File uploaded successfully and is pending admin confirmation",
      reportId: report.id,
      title: title.trim(),
      filename: file.name,
      size: file.size,
      status: "pending_confirmation"
    })

  } catch (error) {
    console.error("Token upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
} 
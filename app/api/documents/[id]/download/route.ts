import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseServer()
    
    // Get the report details including file path
    const { data: report, error } = await supabase
      .from('reports')
      .select('filename, file_type, title, file_path')
      .eq('id', params.id)
      .single()
    
    if (error || !report) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      )
    }

    if (!report.file_path) {
      return NextResponse.json({
        message: "Original file not available. This document was processed before file storage was implemented.",
        filename: report.filename,
        fileType: report.file_type,
        title: report.title,
        suggestion: "The document content is available in text format in the document viewer."
      }, { status: 200 })
    }

    // Get the file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from('documents')
      .download(report.file_path)

    if (storageError || !fileData) {
      console.error('Storage download error:', storageError)
      return NextResponse.json(
        { error: "Failed to retrieve original file" },
        { status: 404 }
      )
    }

    // Convert blob to buffer
    const buffer = Buffer.from(await fileData.arrayBuffer())

    // Return the file with appropriate headers
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': report.file_type,
        'Content-Disposition': `inline; filename="${report.filename}"`,
        'Content-Length': buffer.length.toString(),
      },
    })

  } catch (error) {
    console.error('Error serving document:', error)
    return NextResponse.json(
      { error: "Failed to retrieve document" },
      { status: 500 }
    )
  }
} 
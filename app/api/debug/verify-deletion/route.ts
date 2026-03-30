import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseServer()
    
    // Get all reports
    const { data: reports, error: reportsError } = await supabase
      .from('reports')
      .select('id, title, filename, status, created_at')
      .order('created_at', { ascending: false })

    if (reportsError) {
      throw reportsError
    }

    // Get all document chunks with report info
    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select(`
        id,
        report_id,
        chunk_index,
        created_at,
        reports!inner(id, title, filename)
      `)
      .order('created_at', { ascending: false })

    if (chunksError) {
      throw chunksError
    }

    // Count chunks per report
    const chunkCounts = chunks.reduce((acc: Record<string, number>, chunk: any) => {
      acc[chunk.report_id] = (acc[chunk.report_id] || 0) + 1
      return acc
    }, {})

    // Find orphaned chunks (chunks without corresponding reports)
    const reportIds = new Set(reports.map(r => r.id))
    const orphanedChunks = chunks.filter((chunk: any) => !reportIds.has(chunk.report_id))

    // Find reports without chunks
    const chunkReportIds = new Set(chunks.map((chunk: any) => chunk.report_id))
    const reportsWithoutChunks = reports.filter(report => !chunkReportIds.has(report.id))

    const summary = {
      totalReports: reports.length,
      totalChunks: chunks.length,
      orphanedChunks: orphanedChunks.length,
      reportsWithoutChunks: reportsWithoutChunks.length,
      averageChunksPerReport: reports.length > 0 ? Math.round(chunks.length / reports.length) : 0
    }

    return NextResponse.json({
      summary,
      reports: reports.map(report => ({
        ...report,
        chunkCount: chunkCounts[report.id] || 0
      })),
      orphanedChunks: orphanedChunks.map((chunk: any) => ({
        id: chunk.id,
        report_id: chunk.report_id,
        chunk_index: chunk.chunk_index,
        created_at: chunk.created_at
      })),
      reportsWithoutChunks,
      chunkCounts,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error in verify-deletion endpoint:', error)
    return NextResponse.json(
      { 
        error: "Failed to verify deletion status", 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { reportId } = await request.json()
    
    if (!reportId) {
      return NextResponse.json(
        { error: "Report ID is required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // Check if report exists
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .single()

    // Check if chunks exist for this report
    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select('id, chunk_index, created_at')
      .eq('report_id', reportId)

    return NextResponse.json({
      reportId,
      reportExists: !reportError && !!report,
      report: reportError ? null : report,
      reportError: reportError?.message || null,
      chunksExist: !chunksError && chunks && chunks.length > 0,
      chunkCount: chunks?.length || 0,
      chunks: chunks || [],
      chunksError: chunksError?.message || null,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error in verify-deletion POST endpoint:', error)
    return NextResponse.json(
      { 
        error: "Failed to verify specific report", 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 
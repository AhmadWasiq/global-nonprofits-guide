import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reportId = params.id

    if (!reportId) {
      return NextResponse.json(
        { error: "Report ID is required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    console.log(`[DELETE] Starting deletion process for report: ${reportId}`)

    // First, verify the report exists
    const { data: reportExists, error: checkError } = await supabase
      .from('reports')
      .select('id, title, filename')
      .eq('id', reportId)
      .single()

    if (checkError || !reportExists) {
      console.log(`[DELETE] Report not found: ${reportId}`)
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      )
    }

    console.log(`[DELETE] Found report: ${reportExists.title} (${reportExists.filename})`)

    // Count document chunks before deletion
    const { count: chunkCount, error: countError } = await supabase
      .from('document_chunks')
      .select('*', { count: 'exact', head: true })
      .eq('report_id', reportId)

    if (countError) {
      console.error('[DELETE] Error counting document chunks:', countError)
    } else {
      console.log(`[DELETE] Found ${chunkCount} document chunks to delete`)
    }

    // Delete all document chunks associated with this report
    const { error: chunksError, count: deletedChunks } = await supabase
      .from('document_chunks')
      .delete({ count: 'exact' })
      .eq('report_id', reportId)

    if (chunksError) {
      console.error('[DELETE] Error deleting document chunks:', chunksError)
      return NextResponse.json(
        { error: "Failed to delete document chunks", details: chunksError.message },
        { status: 500 }
      )
    }

    console.log(`[DELETE] Successfully deleted ${deletedChunks} document chunks`)

    // Then delete the report itself
    const { error: reportError, count: deletedReports } = await supabase
      .from('reports')
      .delete({ count: 'exact' })
      .eq('id', reportId)

    if (reportError) {
      console.error('[DELETE] Error deleting report:', reportError)
      return NextResponse.json(
        { error: "Failed to delete report", details: reportError.message },
        { status: 500 }
      )
    }

    console.log(`[DELETE] Successfully deleted ${deletedReports} report(s)`)

    // Verify complete deletion by checking if any related data remains
    const { count: remainingChunks } = await supabase
      .from('document_chunks')
      .select('*', { count: 'exact', head: true })
      .eq('report_id', reportId)

    const { count: remainingReports } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('id', reportId)

    if (remainingChunks && remainingChunks > 0) {
      console.error(`[DELETE] WARNING: ${remainingChunks} document chunks still remain after deletion!`)
    }

    if (remainingReports && remainingReports > 0) {
      console.error(`[DELETE] WARNING: ${remainingReports} reports still remain after deletion!`)
    }

    console.log(`[DELETE] Deletion verification complete. Remaining chunks: ${remainingChunks}, Remaining reports: ${remainingReports}`)

    const deletionSummary = {
      reportId,
      reportTitle: reportExists.title,
      reportFilename: reportExists.filename,
      deletedChunks: deletedChunks || 0,
      deletedReports: deletedReports || 0,
      remainingChunks: remainingChunks || 0,
      remainingReports: remainingReports || 0,
      success: true
    }

    console.log(`[DELETE] Deletion summary:`, deletionSummary)

    return NextResponse.json({
      success: true,
      message: "Report and all associated data deleted successfully",
      summary: deletionSummary
    })

  } catch (error) {
    console.error("[DELETE] Error in delete API:", error)
    return NextResponse.json(
      { 
        error: "Internal server error", 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 
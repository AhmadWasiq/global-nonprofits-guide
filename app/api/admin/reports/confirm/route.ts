import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reportId, confirmedBy } = body

    if (!reportId || !confirmedBy) {
      return NextResponse.json(
        { error: "Report ID and confirmedBy are required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // Update the report to mark as confirmed
    const { data: report, error } = await supabase
      .from('reports')
      .update({
        is_confirmed: true,
        confirmed_by: confirmedBy,
        confirmed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', reportId)
      .select()
      .single()

    if (error) {
      console.error('Error confirming report:', error)
      return NextResponse.json(
        { error: "Failed to confirm report" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Report confirmed successfully",
      report
    })

  } catch (error) {
    console.error("Error in report confirmation:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { reportId } = body

    if (!reportId) {
      return NextResponse.json(
        { error: "Report ID is required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // Get report details first for cleanup
    const { data: report, error: fetchError } = await supabase
      .from('reports')
      .select('file_path')
      .eq('id', reportId)
      .single()

    if (fetchError) {
      console.error('Error fetching report for deletion:', fetchError)
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      )
    }

    // Delete associated chunks first
    await supabase
      .from('document_chunks')
      .delete()
      .eq('report_id', reportId)

    // Delete the file from storage if it exists
    if (report.file_path) {
      await supabase.storage
        .from('documents')
        .remove([report.file_path])
    }

    // Delete the report
    const { error: deleteError } = await supabase
      .from('reports')
      .delete()
      .eq('id', reportId)

    if (deleteError) {
      console.error('Error deleting report:', deleteError)
      return NextResponse.json(
        { error: "Failed to delete report" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Report rejected and deleted successfully"
    })

  } catch (error) {
    console.error("Error in report rejection:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
} 
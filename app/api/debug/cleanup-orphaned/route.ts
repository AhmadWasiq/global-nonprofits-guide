import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseServer()
    
    console.log('[CLEANUP] Starting orphaned data cleanup...')

    // Find orphaned document chunks (chunks without corresponding reports)
    const { data: orphanedChunks, error: orphanError } = await supabase
      .from('document_chunks')
      .select(`
        id,
        report_id,
        chunk_index,
        created_at
      `)
      .not('report_id', 'in', `(SELECT id FROM reports)`)

    if (orphanError) {
      console.error('[CLEANUP] Error finding orphaned chunks:', orphanError)
      throw orphanError
    }

    console.log(`[CLEANUP] Found ${orphanedChunks?.length || 0} orphaned document chunks`)

    let deletedOrphanedChunks = 0

    if (orphanedChunks && orphanedChunks.length > 0) {
      // Delete orphaned chunks
      const orphanedIds = orphanedChunks.map(chunk => chunk.id)
      
      const { error: deleteError, count } = await supabase
        .from('document_chunks')
        .delete({ count: 'exact' })
        .in('id', orphanedIds)

      if (deleteError) {
        console.error('[CLEANUP] Error deleting orphaned chunks:', deleteError)
        throw deleteError
      }

      deletedOrphanedChunks = count || 0
      console.log(`[CLEANUP] Deleted ${deletedOrphanedChunks} orphaned document chunks`)
    }

    // Get final counts
    const { count: totalReports } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })

    const { count: totalChunks } = await supabase
      .from('document_chunks')
      .select('*', { count: 'exact', head: true })

    const summary = {
      orphanedChunksFound: orphanedChunks?.length || 0,
      orphanedChunksDeleted: deletedOrphanedChunks,
      finalReportCount: totalReports || 0,
      finalChunkCount: totalChunks || 0,
      timestamp: new Date().toISOString()
    }

    console.log('[CLEANUP] Cleanup summary:', summary)

    return NextResponse.json({
      success: true,
      message: "Orphaned data cleanup completed",
      summary,
      orphanedChunks: orphanedChunks || []
    })

  } catch (error) {
    console.error('[CLEANUP] Error in cleanup endpoint:', error)
    return NextResponse.json(
      { 
        error: "Failed to cleanup orphaned data", 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseServer()
    
    // Just check for orphaned data without deleting
    const { data: orphanedChunks, error: orphanError } = await supabase
      .from('document_chunks')
      .select(`
        id,
        report_id,
        chunk_index,
        created_at
      `)
      .not('report_id', 'in', `(SELECT id FROM reports)`)

    if (orphanError) {
      throw orphanError
    }

    const { count: totalReports } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })

    const { count: totalChunks } = await supabase
      .from('document_chunks')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      orphanedChunksFound: orphanedChunks?.length || 0,
      orphanedChunks: orphanedChunks || [],
      totalReports: totalReports || 0,
      totalChunks: totalChunks || 0,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error checking orphaned data:', error)
    return NextResponse.json(
      { 
        error: "Failed to check orphaned data", 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 
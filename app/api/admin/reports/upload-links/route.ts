import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import crypto from "crypto"

// GET - List all upload links
export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseServer()
    
    const { data: uploadLinks, error } = await supabase
      .from('upload_links')
      .select(`
        *,
        reports:reports!upload_link_id (
          id,
          title,
          filename,
          upload_date,
          is_confirmed,
          status
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching upload links:', error)
      return NextResponse.json(
        { error: "Failed to fetch upload links" },
        { status: 500 }
      )
    }

    return NextResponse.json({ uploadLinks })

  } catch (error) {
    console.error("Error in upload links GET:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create new upload link
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, expiresIn = 7, maxUploads = 10, createdBy } = body

    if (!title || !createdBy) {
      return NextResponse.json(
        { error: "Title and createdBy are required" },
        { status: 400 }
      )
    }

    // Generate secure token
    const token = crypto.randomBytes(32).toString('hex')
    
    // Calculate expiration date
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + expiresIn)

    const supabase = getSupabaseServer()

    const { data: uploadLink, error } = await supabase
      .from('upload_links')
      .insert({
        token,
        title,
        description: description || null,
        created_by: createdBy,
        expires_at: expiresAt.toISOString(),
        max_uploads: maxUploads,
        current_uploads: 0,
        is_active: true
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating upload link:', error)
      return NextResponse.json(
        { error: "Failed to create upload link" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Upload link created successfully",
      uploadLink,
      uploadUrl: `${request.nextUrl.origin}/upload/${token}`
    })

  } catch (error) {
    console.error("Error in upload links POST:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT - Update upload link (deactivate/reactivate)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, isActive } = body

    if (!id || typeof isActive !== 'boolean') {
      return NextResponse.json(
        { error: "ID and isActive status are required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    const { data: uploadLink, error } = await supabase
      .from('upload_links')
      .update({ 
        is_active: isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating upload link:', error)
      return NextResponse.json(
        { error: "Failed to update upload link" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: `Upload link ${isActive ? 'activated' : 'deactivated'} successfully`,
      uploadLink
    })

  } catch (error) {
    console.error("Error in upload links PUT:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE - Delete upload link
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: "Upload link ID is required" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServer()

    // First, check if there are any reports associated with this upload link
    const { data: associatedReports, error: reportsError } = await supabase
      .from('reports')
      .select('id')
      .eq('upload_link_id', id)

    if (reportsError) {
      console.error('Error checking associated reports:', reportsError)
      return NextResponse.json(
        { error: "Failed to check associated reports" },
        { status: 500 }
      )
    }

    // If there are associated reports, prevent deletion
    if (associatedReports && associatedReports.length > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete upload link with associated reports. Deactivate it instead.",
          hasAssociatedReports: true 
        },
        { status: 400 }
      )
    }

    // Delete the upload link
    const { error } = await supabase
      .from('upload_links')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting upload link:', error)
      return NextResponse.json(
        { error: "Failed to delete upload link" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Upload link deleted successfully"
    })

  } catch (error) {
    console.error("Error in upload links DELETE:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
} 
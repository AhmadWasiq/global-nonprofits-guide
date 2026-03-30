import { getSupabaseServer } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { TextViewerClient } from "./text-viewer-client"

interface TextViewerPageProps {
  params: {
    id: string
  }
}

export default async function TextViewerPage({ params }: TextViewerPageProps) {
  const supabase = getSupabaseServer()
  
  // Get the report details
  const { data: report, error } = await supabase
    .from('reports')
    .select('id, title, content, filename, file_size, upload_date, file_type')
    .eq('id', params.id)
    .single()
  
  if (error || !report) {
    notFound()
  }

  // Only allow TXT files in this viewer
  if (report.file_type !== 'text/plain') {
    notFound()
  }

  return <TextViewerClient report={report} />
} 
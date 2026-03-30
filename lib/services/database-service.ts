"use server"

import { getSupabaseServer } from "@/lib/supabase/server"
import type { Database } from "@/lib/supabase/database.types"

export type Country = Database["public"]["Tables"]["countries"]["Row"]
export type EntityType = Database["public"]["Tables"]["entity_types"]["Row"]
export type Lawyer = Database["public"]["Tables"]["lawyers"]["Row"]
export type Warning = Database["public"]["Tables"]["warnings"]["Row"]
export type Query = Database["public"]["Tables"]["queries"]["Row"]

export async function getCountries(): Promise<Country[]> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("countries").select("*").order("name")

  if (error) {
    console.error("Error fetching countries:", error)
    return []
  }

  return data
}

export async function getCountryById(id: string): Promise<Country | null> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("countries").select("*").eq("id", id).single()

  if (error) {
    console.error("Error fetching country:", error)
    return null
  }

  return data
}

export async function createCountry(
  country: Database["public"]["Tables"]["countries"]["Insert"],
): Promise<Country | null> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("countries").insert(country).select().single()

  if (error) {
    console.error("Error creating country:", error)
    return null
  }

  return data
}

export async function updateCountry(
  id: string,
  country: Database["public"]["Tables"]["countries"]["Update"],
): Promise<Country | null> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("countries").update(country).eq("id", id).select().single()

  if (error) {
    console.error("Error updating country:", error)
    return null
  }

  return data
}

export async function deleteCountry(id: string): Promise<boolean> {
  const supabase = getSupabaseServer()
  const { error } = await supabase.from("countries").delete().eq("id", id)

  if (error) {
    console.error("Error deleting country:", error)
    return false
  }

  return true
}

export async function getEntityTypes(countryId?: string): Promise<EntityType[]> {
  const supabase = getSupabaseServer()
  let query = supabase.from("entity_types").select("*")

  if (countryId) {
    query = query.eq("country_id", countryId)
  }

  const { data, error } = await query.order("name")

  if (error) {
    console.error("Error fetching entity types:", error)
    return []
  }

  return data
}

export async function getLawyers(countryId?: string): Promise<Lawyer[]> {
  const supabase = getSupabaseServer()
  let query = supabase.from("lawyers").select("*")

  if (countryId) {
    query = query.eq("country_id", countryId)
  }

  const { data, error } = await query.order("name")

  if (error) {
    console.error("Error fetching lawyers:", error)
    return []
  }

  return data
}

export async function getWarnings(countryId?: string, entityTypeId?: string): Promise<Warning[]> {
  const supabase = getSupabaseServer()
  let query = supabase.from("warnings").select("*")

  if (countryId) {
    query = query.eq("country_id", countryId)
  }

  if (entityTypeId) {
    query = query.eq("entity_type_id", entityTypeId)
  }

  const { data, error } = await query.order("severity")

  if (error) {
    console.error("Error fetching warnings:", error)
    return []
  }

  return data
}

export async function logQuery(queryText: string, userId?: string): Promise<void> {
  const supabase = getSupabaseServer()
  const { error } = await supabase.from("queries").insert({
    query_text: queryText,
    user_id: userId || null,
  })

  if (error) {
    console.error("Error logging query:", error)
  }
}

export async function getRecentQueries(limit = 5): Promise<Query[]> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase
    .from("queries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching recent queries:", error)
    return []
  }

  return data
}

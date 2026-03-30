export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      countries: {
        Row: {
          id: string
          name: string
          code: string
          region: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          region: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          region?: string
          created_at?: string
          updated_at?: string
        }
      }
      entity_types: {
        Row: {
          id: string
          name: string
          description: string
          country_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          country_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          country_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      lawyers: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          country_id: string
          specialization: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          country_id: string
          specialization: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          country_id?: string
          specialization?: string
          created_at?: string
          updated_at?: string
        }
      }
      warnings: {
        Row: {
          id: string
          title: string
          description: string
          country_id: string
          entity_type_id: string | null
          severity: "low" | "medium" | "high"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          country_id: string
          entity_type_id?: string | null
          severity: "low" | "medium" | "high"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          country_id?: string
          entity_type_id?: string | null
          severity?: "low" | "medium" | "high"
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          password_hash: string
          role: "user" | "admin"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          password_hash: string
          role?: "user" | "admin"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          password_hash?: string
          role?: "user" | "admin"
          created_at?: string
          updated_at?: string
        }
      }
      nonprofits: {
        Row: {
          id: string
          organization_name: string
          organization_type: string
          mission_statement: string | null
          website_url: string | null
          contact_email: string | null
          contact_phone: string | null
          address_line1: string | null
          address_line2: string | null
          city: string | null
          state: string | null
          zip_code: string | null
          country: string | null
          tax_exempt_status: string | null
          ein: string | null
          founded_year: number | null
          annual_revenue: string | null
          employee_count: string | null
          programs_services: string | null
          target_demographics: string | null
          geographic_scope: string | null
          legal_structure: string | null
          registration_requirements: Json | null
          compliance_obligations: Json | null
          governance_structure: Json | null
          board_composition: Json | null
          conflict_of_interest_policies: Json | null
          financial_reporting_requirements: Json | null
          fundraising_regulations: Json | null
          volunteer_management_policies: Json | null
          risk_management_framework: Json | null
          intellectual_property_considerations: Json | null
          international_operations: Json | null
          merger_acquisition_guidelines: Json | null
          dissolution_procedures: Json | null
          technology_compliance: Json | null
          data_privacy_protection: Json | null
          environmental_social_governance: Json | null
          impact_measurement: Json | null
          stakeholder_engagement: Json | null
          transparency_accountability: Json | null
          ethical_guidelines: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_name: string
          organization_type: string
          mission_statement?: string | null
          website_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          country?: string | null
          tax_exempt_status?: string | null
          ein?: string | null
          founded_year?: number | null
          annual_revenue?: string | null
          employee_count?: string | null
          programs_services?: string | null
          target_demographics?: string | null
          geographic_scope?: string | null
          legal_structure?: string | null
          registration_requirements?: Json | null
          compliance_obligations?: Json | null
          governance_structure?: Json | null
          board_composition?: Json | null
          conflict_of_interest_policies?: Json | null
          financial_reporting_requirements?: Json | null
          fundraising_regulations?: Json | null
          volunteer_management_policies?: Json | null
          risk_management_framework?: Json | null
          intellectual_property_considerations?: Json | null
          international_operations?: Json | null
          merger_acquisition_guidelines?: Json | null
          dissolution_procedures?: Json | null
          technology_compliance?: Json | null
          data_privacy_protection?: Json | null
          environmental_social_governance?: Json | null
          impact_measurement?: Json | null
          stakeholder_engagement?: Json | null
          transparency_accountability?: Json | null
          ethical_guidelines?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_name?: string
          organization_type?: string
          mission_statement?: string | null
          website_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          country?: string | null
          tax_exempt_status?: string | null
          ein?: string | null
          founded_year?: number | null
          annual_revenue?: string | null
          employee_count?: string | null
          programs_services?: string | null
          target_demographics?: string | null
          geographic_scope?: string | null
          legal_structure?: string | null
          registration_requirements?: Json | null
          compliance_obligations?: Json | null
          governance_structure?: Json | null
          board_composition?: Json | null
          conflict_of_interest_policies?: Json | null
          financial_reporting_requirements?: Json | null
          fundraising_regulations?: Json | null
          volunteer_management_policies?: Json | null
          risk_management_framework?: Json | null
          intellectual_property_considerations?: Json | null
          international_operations?: Json | null
          merger_acquisition_guidelines?: Json | null
          dissolution_procedures?: Json | null
          technology_compliance?: Json | null
          data_privacy_protection?: Json | null
          environmental_social_governance?: Json | null
          impact_measurement?: Json | null
          stakeholder_engagement?: Json | null
          transparency_accountability?: Json | null
          ethical_guidelines?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          title: string
          filename: string
          content: string
          file_size: number
          file_type: string
          file_path: string | null
          upload_date: string
          uploaded_by: string | null
          upload_link_id: string | null
          is_confirmed: boolean
          confirmed_by: string | null
          confirmed_at: string | null
          status: "processing" | "completed" | "failed"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          filename: string
          content: string
          file_size: number
          file_type: string
          file_path?: string | null
          upload_date?: string
          uploaded_by?: string | null
          upload_link_id?: string | null
          is_confirmed?: boolean
          confirmed_by?: string | null
          confirmed_at?: string | null
          status?: "processing" | "completed" | "failed"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          filename?: string
          content?: string
          file_size?: number
          file_type?: string
          file_path?: string | null
          upload_date?: string
          uploaded_by?: string | null
          upload_link_id?: string | null
          is_confirmed?: boolean
          confirmed_by?: string | null
          confirmed_at?: string | null
          status?: "processing" | "completed" | "failed"
          created_at?: string
          updated_at?: string
        }
      }
      document_chunks: {
        Row: {
          id: string
          report_id: string
          chunk_index: number
          content: string
          embedding: number[] | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          report_id: string
          chunk_index: number
          content: string
          embedding?: number[] | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          report_id?: string
          chunk_index?: number
          content?: string
          embedding?: number[] | null
          metadata?: Json
          created_at?: string
        }
      }
      upload_links: {
        Row: {
          id: string
          token: string
          title: string
          description: string | null
          created_by: string
          expires_at: string
          max_uploads: number
          current_uploads: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          token: string
          title: string
          description?: string | null
          created_by: string
          expires_at: string
          max_uploads?: number
          current_uploads?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          token?: string
          title?: string
          description?: string | null
          created_by?: string
          expires_at?: string
          max_uploads?: number
          current_uploads?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      queries: {
        Row: {
          id: string
          query_text: string
          user_id: string | null
          query_type: "web_search" | "rag"
          created_at: string
        }
        Insert: {
          id?: string
          query_text: string
          user_id?: string | null
          query_type?: "web_search" | "rag"
          created_at?: string
        }
        Update: {
          id?: string
          query_text?: string
          user_id?: string | null
          query_type?: "web_search" | "rag"
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      search_document_chunks: {
        Args: {
          query_embedding: number[]
          match_threshold: number
          match_count: number
        }
        Returns: {
          id: string
          report_id: string
          content: string
          metadata: Json
          similarity: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

import { supabase } from "./supabase"
import type { Gap } from "./mock-data"

export interface AssessmentRecord {
  id: string
  project_name: string
  overall_tier: number
  created_at: string
}

export interface SecurityGapRecord {
  id: string
  assessment_id: string
  nist_function: string
  control_code: string
  control_description: string
  status: string
  remediation_status: string
  created_at: string
}

// Fetch all assessments to display in the History table
export async function getAssessmentsList(): Promise<AssessmentRecord[]> {
  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching assessments:", error)
    return []
  }
  return data as AssessmentRecord[]
}

// Fetch historical tiers for a specific project name to plot on the Dashboard trendline
export async function getProjectHistory(projectName: string) {
  const { data, error } = await supabase
    .from("assessments")
    .select("created_at, overall_tier")
    .eq("project_name", projectName)
    .order("created_at", { ascending: true }) // chronological order for graphs

  if (error) {
    console.error("Error fetching project history:", error)
    return []
  }
  
  // Format for the Recharts graph
  return data.map((row) => ({
    date: new Date(row.created_at).toLocaleDateString(),
    tier: row.overall_tier
  }))
}

// Fetch full details of a specific assessment to reload it
export async function getAssessmentDetails(assessmentId: string) {
  // 1. Fetch the assessment record
  const { data: assessment, error: assessmentError } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", assessmentId)
    .single()

  if (assessmentError || !assessment) {
    console.error("Error fetching assessment:", assessmentError)
    throw new Error("Assessment not found")
  }

  // 2. Fetch the associated gaps
  const { data: gapsData, error: gapsError } = await supabase
    .from("security_gaps")
    .select("*")
    .eq("assessment_id", assessmentId)

  if (gapsError) {
    console.error("Error fetching gaps:", gapsError)
    throw new Error("Failed to load security gaps")
  }

  // 3. Map the database gaps back to the application's expected Gap format
  const mappedGaps: Gap[] = (gapsData || []).map((row: SecurityGapRecord) => {
    // Determine severity from status (simplified logic for reload)
    let severity: Gap["severity"] = "Medium"
    if (row.status === "Not Implemented" || row.status === "Not Started") {
      severity = "Critical"
    } else if (row.status === "Partial") {
      severity = "Medium"
    } else if (row.status === "Implemented") {
      severity = "Low" // Or compliant
    }

    return {
      id: row.control_code,
      function: row.nist_function as Gap["function"],
      title: row.control_description,
      description: row.control_description,
      severity: severity,
      status: row.status === "Partial" ? "In Progress" : "To Do",
      aiExplanation: "",
      remediationSteps: [],
    }
  })

  return {
    assessment: assessment as AssessmentRecord,
    gaps: mappedGaps
  }
}

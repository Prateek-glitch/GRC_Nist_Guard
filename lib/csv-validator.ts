// // CSV validator for NIST CSF audit data.
// // Normalizes headers and maps real-world column variants to canonical fields.

// export type CanonicalField = "controlId" | "nistFunction" | "category" | "status" | "comments"

// export const FIELD_ALIASES: Record<CanonicalField, string[]> = {
//   controlId: [
//     "controlid",
//     "control_id",
//     "id",
//     "nistcontrolid",
//     "controlnumber",
//     "controlref",
//   ],
//   nistFunction: [
//     "function",
//     "nistfunction",
//     "nist_function",
//     "csffunction",
//     "pillar",
//     "domain",
//   ],
//   category: [
//     "category",
//     "controlcategory",
//     "subcategory",
//     "controlname",
//     "control_name",
//     "name",
//     "title",
//     "controltitle",
//     "area",
//   ],
//   status: [
//     "status",
//     "implementationstatus",
//     "implementation_status",
//     "compliancestatus",
//     "currentstatus",
//     "state",
//   ],
//   comments: [
//     "comments",
//     "notes",
//     "implementationnotes",
//     "implementation_notes",
//     "remarks",
//     "description",
//     "observations",
//     "evidence",
//     "comment",
//   ],
// }

// // export const REQUIRED_FIELDS: CanonicalField[] = ["controlId", "nistFunction", "status"]
// export const REQUIRED_FIELDS: CanonicalField[] = ["controlId", "status"]

// export const FRIENDLY_FIELD_NAMES: Record<CanonicalField, string> = {
//   controlId: "Control ID",
//   nistFunction: "NIST Function",
//   category: "Category",
//   status: "Status",
//   comments: "Comments",
// }

// // Examples of accepted header names to surface in error messages.
// export const HUMAN_ALIASES: Record<CanonicalField, string[]> = {
//   controlId: ["ControlID", "Control_ID", "ID", "ControlRef"],
//   nistFunction: ["Function", "NIST_Function", "CSFFunction", "Domain"],
//   category: ["Category", "Control_Name", "Subcategory", "Title"],
//   status: ["Status", "Implementation_Status", "State", "ComplianceStatus"],
//   comments: ["Comments", "Notes", "Implementation_Notes", "Remarks"],
// }

// export type ColumnMap = Partial<Record<CanonicalField, string>>

// /** Lowercase + strip spaces, underscores, hyphens, dots. */
// export function normalizeHeader(raw: string): string {
//   return (raw ?? "").toLowerCase().replace(/[\s_\-.]+/g, "")
// }

// export interface ValidationResult {
//   ok: boolean
//   columnMap: ColumnMap
//   missing: CanonicalField[]
//   errorMessage?: string
// }

// /**
//  * Validates raw CSV header strings and returns a column map from canonical
//  * field names to the actual header strings present in the file.
//  */
// export function validateHeaders(rawHeaders: string[]): ValidationResult {
//   const headers = (rawHeaders ?? []).filter((h) => typeof h === "string")
//   const normalizedToRaw = new Map<string, string>()
//   for (const h of headers) {
//     const n = normalizeHeader(h)
//     if (n && !normalizedToRaw.has(n)) normalizedToRaw.set(n, h)
//   }

//   const columnMap: ColumnMap = {}
//   for (const field of Object.keys(FIELD_ALIASES) as CanonicalField[]) {
//     for (const alias of FIELD_ALIASES[field]) {
//       const key = normalizeHeader(alias)
//       if (normalizedToRaw.has(key)) {
//         columnMap[field] = normalizedToRaw.get(key)
//         break
//       }
//     }
//   }

//   const missing = REQUIRED_FIELDS.filter((f) => !columnMap[f])
//   if (missing.length > 0) {
//     const parts = missing.map(
//       (f) =>
//         `Could not find a column for '${FRIENDLY_FIELD_NAMES[f]}'. Accepted names: ${HUMAN_ALIASES[f].join(", ")}.`,
//     )
//     return {
//       ok: false,
//       columnMap,
//       missing,
//       errorMessage: `CSV format error: ${parts.join(" ")}`,
//     }
//   }

//   return { ok: true, columnMap, missing: [] }
// }

// export type CanonicalStatus = "Implemented" | "Partial" | "Not Implemented"

// const STATUS_MAP: Record<string, CanonicalStatus> = {
//   // Implemented
//   implemented: "Implemented",
//   yes: "Implemented",
//   complete: "Implemented",
//   completed: "Implemented",
//   done: "Implemented",
//   fullyimplemented: "Implemented",
//   full: "Implemented",
//   compliant: "Implemented",
//   passed: "Implemented",
//   // Partial
//   partial: "Partial",
//   partiallyimplemented: "Partial",
//   inprogress: "Partial",
//   ongoing: "Partial",
//   underway: "Partial",
//   started: "Partial",
//   // Not Implemented
//   notimplemented: "Not Implemented",
//   no: "Not Implemented",
//   none: "Not Implemented",
//   notstarted: "Not Implemented",
//   missing: "Not Implemented",
//   gap: "Not Implemented",
//   failed: "Not Implemented",
//   noncompliant: "Not Implemented",
//   open: "Not Implemented",
//   notdone: "Not Implemented",
// }

// /** Maps any free-form status string to the canonical 3-tier system. */
// export function normalizeStatus(raw: string | undefined | null): CanonicalStatus {
//   if (!raw) return "Not Implemented"
//   const key = normalizeHeader(raw)
//   return STATUS_MAP[key] ?? "Not Implemented"
// }

// /** Format a file size for display: KB under 1MB, MB at or above 1MB. */
// export function formatFileSize(bytes: number): string {
//   if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
//   return `${(bytes / 1024 / 1024).toFixed(2)} MB`
// }

// export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB



// version 2

// CSV validator for NIST CSF audit data.
// Normalizes headers and maps real-world column variants to canonical fields.

export type CanonicalField = "controlId" | "nistFunction" | "category" | "status" | "comments"

export const FIELD_ALIASES: Record<CanonicalField, string[]> = {
  controlId: [
    "controlid",
    "control_id",
    "id",
    "nistcontrolid",
    "nistcontrol",
    "nist_control",
    "controlnumber",
    "controlref",
  ],
  nistFunction: [
    "function",
    "nistfunction",
    "nist_function",
    "csffunction",
    "pillar",
    "domain",
  ],
  category: [
    "category",
    "controlcategory",
    "subcategory",
    "controlname",
    "control_name",
    "name",
    "title",
    "controltitle",
    "area",
  ],
  status: [
    "status",
    "implementationstatus",
    "implementation_status",
    "compliancestatus",
    "currentstatus",
    "state",
  ],
  comments: [
    "comments",
    "notes",
    "implementationnotes",
    "implementation_notes",
    "remarks",
    "description",
    "observations",
    "evidence",
    "comment",
  ],
}

// Function column is optional, system will auto-calculate it from the ID
export const REQUIRED_FIELDS: CanonicalField[] = ["controlId", "status"]

export const FRIENDLY_FIELD_NAMES: Record<CanonicalField, string> = {
  controlId: "Control ID",
  nistFunction: "NIST Function",
  category: "Category",
  status: "Status",
  comments: "Comments",
}

// Examples of accepted header names to surface in error messages.
export const HUMAN_ALIASES: Record<CanonicalField, string[]> = {
  controlId: ["ControlID", "Control_ID", "ID", "ControlRef", "NIST_Control"],
  nistFunction: ["Function", "NIST_Function", "CSFFunction", "Domain"],
  category: ["Category", "Control_Name", "Subcategory", "Title"],
  status: ["Status", "Implementation_Status", "State", "ComplianceStatus"],
  comments: ["Comments", "Notes", "Implementation_Notes", "Remarks", "Description"],
}

export type ColumnMap = Partial<Record<CanonicalField, string>>

/** Lowercase + strip spaces, underscores, hyphens, dots. */
export function normalizeHeader(raw: string): string {
  return (raw ?? "").toLowerCase().replace(/[\s_\-.]+/g, "")
}

export interface ValidationResult {
  ok: boolean
  columnMap: ColumnMap
  missing: CanonicalField[]
  errorMessage?: string
}

/**
 * Validates raw CSV header strings and returns a column map from canonical
 * field names to the actual header strings present in the file.
 */
export function validateHeaders(rawHeaders: string[]): ValidationResult {
  const headers = (rawHeaders ?? []).filter((h) => typeof h === "string")
  const normalizedToRaw = new Map<string, string>()
  for (const h of headers) {
    const n = normalizeHeader(h)
    if (n && !normalizedToRaw.has(n)) normalizedToRaw.set(n, h)
  }

  const columnMap: ColumnMap = {}
  for (const field of Object.keys(FIELD_ALIASES) as CanonicalField[]) {
    for (const alias of FIELD_ALIASES[field]) {
      const key = normalizeHeader(alias)
      if (normalizedToRaw.has(key)) {
        columnMap[field] = normalizedToRaw.get(key)
        break
      }
    }
  }

  const missing = REQUIRED_FIELDS.filter((f) => !columnMap[f])
  if (missing.length > 0) {
    const parts = missing.map(
      (f) =>
        `Could not find a column for '${FRIENDLY_FIELD_NAMES[f]}'. Accepted names: ${HUMAN_ALIASES[f].join(", ")}.`,
    )
    return {
      ok: false,
      columnMap,
      missing,
      errorMessage: `CSV format error: ${parts.join(" ")}`,
    }
  }

  return { ok: true, columnMap, missing: [] }
}

export type CanonicalStatus = "Implemented" | "Partial" | "Not Implemented"

const STATUS_MAP: Record<string, CanonicalStatus> = {
  // Implemented
  implemented: "Implemented",
  yes: "Implemented",
  complete: "Implemented",
  completed: "Implemented",
  done: "Implemented",
  fullyimplemented: "Implemented",
  full: "Implemented",
  compliant: "Implemented",
  passed: "Implemented",
  pass: "Implemented",
  // Partial
  partial: "Partial",
  partiallyimplemented: "Partial",
  inprogress: "Partial",
  ongoing: "Partial",
  underway: "Partial",
  started: "Partial",
  // Not Implemented
  notimplemented: "Not Implemented",
  no: "Not Implemented",
  none: "Not Implemented",
  notstarted: "Not Implemented",
  missing: "Not Implemented",
  gap: "Not Implemented",
  failed: "Not Implemented",
  fail: "Not Implemented",
  noncompliant: "Not Implemented",
  open: "Not Implemented",
  notdone: "Not Implemented",
}

/** Maps any free-form status string to the canonical 3-tier system. */
export function normalizeStatus(raw: string | undefined | null): CanonicalStatus {
  if (!raw) return "Not Implemented"
  const key = normalizeHeader(raw)
  return STATUS_MAP[key] ?? "Not Implemented"
}

/** Format a file size for display: KB under 1MB, MB at or above 1MB. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}
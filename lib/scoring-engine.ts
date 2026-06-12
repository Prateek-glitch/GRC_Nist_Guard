// import { MaturityScore, Gap, FunctionKey } from "./mock-data"

// export function calculateAuditResults(rows: any[]) {
//   // Initialize counters for the 6 NIST functions
//   const functionStats: Record<FunctionKey, { total: number; earned: number }> = {
//     Govern: { total: 0, earned: 0 },
//     Identify: { total: 0, earned: 0 },
//     Protect: { total: 0, earned: 0 },
//     Detect: { total: 0, earned: 0 },
//     Respond: { total: 0, earned: 0 },
//     Recover: { total: 0, earned: 0 },
//   }

//   const generatedGaps: Gap[] = []
//   let validControlsCount = 0

//   // 1. Point Assignment & Gap Extraction
//   rows.forEach((row, index) => {
//     // If the function isn't one of the core 6, skip it
//     const fn = row.nistFunction as FunctionKey
//     if (!functionStats[fn]) return 

//     validControlsCount++
//     functionStats[fn].total += 1

//     if (row.status === "Implemented") {
//       functionStats[fn].earned += 1 // Full Point
//     } else if (row.status === "Partial") {
//       functionStats[fn].earned += 0.5 // Half Point
      
//       // Save as a Gap for the UI
//       generatedGaps.push({
//         id: row.controlId || `UNK-${index}`,
//         function: fn,
//         title: row.category || "Control Gap",
//         description: row.comments || "Implementation is incomplete. Needs remediation.",
//         severity: "Medium",
//         status: "In Progress",
//         aiExplanation: "",
//         remediationSteps: [],
//       })
//     } else {
//       // Not Implemented = 0 Points
//       functionStats[fn].earned += 0 
      
//       // Save as a Critical Gap for the UI
//       generatedGaps.push({
//         id: row.controlId || `UNK-${index}`,
//         function: fn,
//         title: row.category || "Control Gap",
//         description: row.comments || "Complete gap detected. No implementation found.",
//         severity: "Critical",
//         status: "To Do",
//         aiExplanation: "",
//         remediationSteps: [],
//       })
//     }
//   })

//   // 2. Function-Level Percentage Scoring
//   const functionsOutput: any = {}
//   let totalFunctionPercentage = 0
//   let activeFunctions = 0

//   Object.keys(functionStats).forEach((key) => {
//     const fn = key as FunctionKey
//     const stats = functionStats[fn]
//     let score = 0
    
//     // Calculate (Earned / Total) * 100
//     if (stats.total > 0) {
//       score = Math.round((stats.earned / stats.total) * 100)
//       activeFunctions++
//     }
//     totalFunctionPercentage += score

//     let status = "Critical Gap"
//     if (score >= 90) status = "Compliant"
//     else if (score >= 40) status = "Partial"

//     functionsOutput[fn] = { score, status }
//   })

//   // 3. Overall Maturity Score Calculation (Average of active functions)
//   const overall = activeFunctions > 0 ? Math.round(totalFunctionPercentage / activeFunctions) : 0

//   // 4. The Tier Decoding Algorithm
//   let tier = 1
//   let tierLabel = "Tier 1 — Partial"
//   if (overall >= 90) {
//     tier = 4
//     tierLabel = "Tier 4 — Adaptive"
//   } else if (overall >= 70) {
//     tier = 3
//     tierLabel = "Tier 3 — Repeatable"
//   } else if (overall >= 40) {
//     tier = 2
//     tierLabel = "Tier 2 — Risk Informed"
//   }

//   const scoreData: MaturityScore = {
//     overall,
//     tier,
//     tierLabel,
//     controlsAssessed: validControlsCount,
//     functions: functionsOutput,
//     history: [
//         { date: "Current Audit", tier: tier }
//     ]
//   }

//   return { scoreData, generatedGaps }
// }




// version 2

import { MaturityScore, Gap, FunctionKey } from "./mock-data"

export function calculateAuditResults(rows: any[]) {
  // Initialize counters for the 6 NIST functions
  const functionStats: Record<FunctionKey, { total: number; earned: number }> = {
    Govern: { total: 0, earned: 0 },
    Identify: { total: 0, earned: 0 },
    Protect: { total: 0, earned: 0 },
    Detect: { total: 0, earned: 0 },
    Respond: { total: 0, earned: 0 },
    Recover: { total: 0, earned: 0 },
  }

  // Use a Map to deduplicate gaps by Control ID
  const gapsMap = new Map<string, Gap>()
  let validControlsCount = 0

  // 1. Point Assignment & Gap Extraction
  rows.forEach((row, index) => {
    // If the function isn't one of the core 6, skip it
    const fn = row.nistFunction as FunctionKey
    if (!functionStats[fn]) return 

    validControlsCount++
    functionStats[fn].total += 1

    if (row.status === "Implemented") {
      functionStats[fn].earned += 1 // Full Point
    } else {
      // It is either Partial or Not Implemented
      const isPartial = row.status === "Partial"
      
      if (isPartial) {
        functionStats[fn].earned += 0.5 // Half Point
      }
      
      const gapId = row.controlId || `UNK-${index}`
      const newSeverity = isPartial ? "Medium" : "Critical"
      const newStatus = isPartial ? "In Progress" : "To Do"
      const evidence = row.comments || "Implementation is incomplete."

      // DEDUPLICATION LOGIC
      if (gapsMap.has(gapId)) {
        const existing = gapsMap.get(gapId)!
        // Escalate severity if any of the grouped failures are Critical
        if (newSeverity === "Critical") existing.severity = "Critical"
        if (newStatus === "To Do") existing.status = "To Do"
        
        // Append the new evidence so Gemini has all the context, 
        // avoiding duplicates to keep the prompt clean.
        if (!existing.description.includes(evidence)) {
          existing.description += ` | ${evidence}`
        }
      } else {
        // Create the initial gap entry
        gapsMap.set(gapId, {
          id: gapId,
          function: fn,
          title: row.category || `${gapId} Control Gap`,
          description: evidence,
          severity: newSeverity,
          status: newStatus,
          aiExplanation: "",
          remediationSteps: [],
        })
      }
    }
  })

  // Convert the deduplicated map back into an array for the UI
  const generatedGaps = Array.from(gapsMap.values())

  // 2. Function-Level Percentage Scoring
  const functionsOutput: any = {}
  let totalFunctionPercentage = 0
  let activeFunctions = 0

  Object.keys(functionStats).forEach((key) => {
    const fn = key as FunctionKey
    const stats = functionStats[fn]
    let score = 0
    
    // Calculate (Earned / Total) * 100
    if (stats.total > 0) {
      score = Math.round((stats.earned / stats.total) * 100)
      activeFunctions++
    }
    totalFunctionPercentage += score

    let status = "Critical Gap"
    if (score >= 90) status = "Compliant"
    else if (score >= 40) status = "Partial"

    functionsOutput[fn] = { score, status }
  })

  // 3. Overall Maturity Score Calculation (Average of active functions)
  const overall = activeFunctions > 0 ? Math.round(totalFunctionPercentage / activeFunctions) : 0

  // 4. The Tier Decoding Algorithm
  let tier = 1
  let tierLabel = "Tier 1 — Partial"
  if (overall >= 90) {
    tier = 4
    tierLabel = "Tier 4 — Adaptive"
  } else if (overall >= 70) {
    tier = 3
    tierLabel = "Tier 3 — Repeatable"
  } else if (overall >= 40) {
    tier = 2
    tierLabel = "Tier 2 — Risk Informed"
  }

  const scoreData: MaturityScore = {
    overall,
    tier,
    tierLabel,
    controlsAssessed: validControlsCount,
    functions: functionsOutput,
    history: [
        { date: "Current Audit", tier: tier }
    ]
  }

  return { scoreData, generatedGaps }
}
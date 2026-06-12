import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextResponse } from "next/server"

// Initialize the Google Gen AI SDK
const apiKey = process.env.GEMINI_API_KEY
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

export async function POST(req: Request) {
  if (!genAI) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in the environment variables." },
      { status: 500 }
    )
  }

  try {
    const body = await req.json()
    const { 
      promptType, 
      gapId, 
      gapTitle, 
      gapDescription, 
      function: nistFunction,
      language = "English",
      policyType = "Security Policy",
      detailLevel = "Standard",
      sections = []
    } = body

    // We use Gemini 1.5 Flash for high-speed text generation
    // const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" })
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
    })

    let prompt = ""

    // ── PROMPT 1: PLAIN ENGLISH EXPLANATION ──
    if (promptType === "explain") {
      prompt = `
        You are a Senior Cybersecurity Auditor explaining a finding to a business executive.
        The organization failed the following NIST CSF 2.0 control:
        
        - NIST Function: ${nistFunction}
        - Control ID: ${gapId}
        - Control Name: ${gapTitle}
        - Audit Evidence (Failure Reason): ${gapDescription}

        Provide a concise, 3-4 paragraph explanation. 
        1. Explain what this control means in plain English.
        2. Explain the real-world business risk of failing this control based on the audit evidence.
        3. Suggest a high-level first step for remediation.
        Keep the tone professional, objective, and urgent but not alarmist.
      `
    }
    
    // ── PROMPT 2: FULL POLICY GENERATION ──
    else if (promptType === "policy") {
      prompt = `
        You are a highly experienced GRC (Governance, Risk, and Compliance) specialist.
        Write a formal ${policyType} to remediate a specific NIST CSF 2.0 security gap.

        Context:
        - Control ID: ${gapId}
        - Control Name: ${gapTitle}
        - Current Status / Audit Evidence: ${gapDescription}
        
        Requirements:
        - Output Language: ${language}
        - Level of Detail: ${detailLevel}
        - Mandatory Sections to Include: ${sections.join(", ")}
        
        Formatting Rules:
        - Use strict Markdown formatting.
        - Use an H1 (#) for the main title.
        - Use H2 (##) for the mandatory sections requested.
        - Use bullet points, bold text, and code blocks where appropriate to make it highly readable.
        - The policy must directly address the 'Audit Evidence' to ensure it actually solves the specific failure.
        - Do not include introductory conversational text (e.g., "Here is your policy"). Output ONLY the markdown document.
      `
    } else {
      return NextResponse.json({ error: "Invalid promptType provided." }, { status: 400 })
    }

    // Call Gemini
    const result = await model.generateContent(prompt)
    const text = result.response.text()

    // Return the generated text to the Next.js frontend
    return NextResponse.json({ text })

  } catch (error) {
    console.error("Gemini API Error:", error)
    return NextResponse.json(
      { error: "Failed to generate content from AI." },
      { status: 500 }
    )
  }
}
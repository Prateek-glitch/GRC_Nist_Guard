// MOCK DATA — replace with real API responses when backend is wired up.

export type FunctionKey = "Govern" | "Identify" | "Protect" | "Detect" | "Respond" | "Recover"

export type Severity = "Critical" | "High" | "Medium" | "Low"

export type GapStatus = "To Do" | "In Progress" | "Remediated"

export interface MaturityFunction {
  score: number
  status: "Compliant" | "Partial" | "Critical Gap"
}

export interface MaturityScore {
  overall: number
  tier: number
  tierLabel: string
  controlsAssessed: number
  functions: Record<FunctionKey, MaturityFunction>
  history: { date: string; tier: number }[]
}

export interface Gap {
  id: string
  function: FunctionKey
  title: string
  description: string
  severity: Severity
  status: GapStatus
  aiExplanation: string
  remediationSteps: string[]
}

// MOCK — replace with POST /api/upload-csv response
export const MOCK_MATURITY_SCORE: MaturityScore = {
  overall: 68,
  tier: 2,
  tierLabel: "Tier 2 — Risk Informed",
  controlsAssessed: 147,
  functions: {
    Govern: { score: 72, status: "Compliant" },
    Identify: { score: 80, status: "Compliant" },
    Protect: { score: 55, status: "Partial" },
    Detect: { score: 60, status: "Partial" },
    Respond: { score: 45, status: "Critical Gap" },
    Recover: { score: 70, status: "Compliant" },
  },
  history: [
    { date: "Q1 2024", tier: 1.2 },
    { date: "Q2 2024", tier: 1.5 },
    { date: "Q3 2024", tier: 1.8 },
    { date: "Q4 2024", tier: 2.0 },
    { date: "Q1 2025", tier: 2.1 },
    { date: "Current", tier: 2.3 },
  ],
}

// MOCK — replace with POST /api/analyze-gaps response
export const MOCK_GAPS: Gap[] = [
  {
    id: "PR.AC-1",
    function: "Protect",
    title: "Identity Management & Access Control",
    description:
      "Identities and credentials are not fully managed for authorized devices, users, and processes.",
    severity: "Critical",
    status: "To Do",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "PR.DS-1",
    function: "Protect",
    title: "Data-at-Rest Protection",
    description: "Data-at-rest is inadequately protected using insufficient encryption standards.",
    severity: "Critical",
    status: "To Do",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "DE.AE-2",
    function: "Detect",
    title: "Anomaly & Event Analysis",
    description: "Detected events are not sufficiently analyzed to understand attack targets and methods.",
    severity: "High",
    status: "In Progress",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "RS.RP-1",
    function: "Respond",
    title: "Response Planning Execution",
    description: "Response plan is not consistently executed during or after an incident.",
    severity: "Critical",
    status: "To Do",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "GV.OC-1",
    function: "Govern",
    title: "Organizational Context",
    description: "The organizational mission and stakeholder expectations are not formally documented.",
    severity: "Medium",
    status: "Remediated",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "ID.AM-2",
    function: "Identify",
    title: "Software Asset Inventory",
    description: "Software platforms and applications within the organization are not fully inventoried.",
    severity: "High",
    status: "In Progress",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "PR.IP-1",
    function: "Protect",
    title: "Baseline Configuration Management",
    description: "A baseline configuration of IT systems is not established or maintained.",
    severity: "High",
    status: "To Do",
    aiExplanation: "",
    remediationSteps: [],
  },
  {
    id: "RC.RP-1",
    function: "Recover",
    title: "Recovery Planning Execution",
    description: "Recovery processes and procedures are not executed and maintained.",
    severity: "Medium",
    status: "To Do",
    aiExplanation: "",
    remediationSteps: [],
  },
]

// MOCK — example AI explanation text for PR.AC-1
export const MOCK_AI_EXPLANATION =
  "This control requires implementing Role-Based Access Control (RBAC) " +
  "with multi-factor authentication (MFA) enforcement across all privileged " +
  "accounts. The current partial implementation leaves administrative accounts " +
  "exposed to credential-based attacks. Remediation involves deploying an " +
  "Identity Provider (IdP) such as Okta or Azure AD, enforcing MFA via TOTP " +
  "or hardware keys, and conducting a quarterly access review process."

// MOCK — example generated policy markdown
export const MOCK_POLICY_MARKDOWN = `# Access Control Policy
**Control:** PR.AC-1 | **Framework:** NIST CSF 2.0 | **Tier Target:** 3

## 1. Purpose
This policy establishes requirements for managing identities, credentials, and access to organizational systems in accordance with NIST CSF 2.0 Identity Management and Access Control (PR.AC) subcategory requirements.

## 2. Scope
This policy applies to all employees, contractors, and third-party vendors who require access to organizational information systems.

## 3. Policy Requirements

### 3.1 Identity Management
- All user accounts must be provisioned through the approved Identity Provider
- Privileged accounts must be separate from standard user accounts
- Service accounts must follow the principle of least privilege

### 3.2 Multi-Factor Authentication
- MFA is **mandatory** for all privileged accounts
- MFA is **mandatory** for all remote access sessions
- Acceptable MFA methods: TOTP authenticator apps, hardware security keys

### 3.3 Access Reviews
- Quarterly access reviews must be conducted by system owners
- Accounts inactive for 90+ days must be disabled automatically

## 4. Compliance & Enforcement
Non-compliance with this policy may result in disciplinary action up to and including termination of access or employment.

## 5. Review Cycle
This policy shall be reviewed annually or following a significant security incident.

---
*Generated by NIST CSF Maturity Assessor | AI-assisted draft — requires human review*
`

export const FUNCTION_COLORS: Record<
  FunctionKey,
  { text: string; bg: string; border: string; dot: string }
> = {
  Govern: { text: "text-violet-400", bg: "bg-violet-950", border: "border-violet-800", dot: "bg-violet-400" },
  Identify: { text: "text-blue-400", bg: "bg-blue-950", border: "border-blue-800", dot: "bg-blue-400" },
  Protect: { text: "text-emerald-400", bg: "bg-emerald-950", border: "border-emerald-800", dot: "bg-emerald-400" },
  Detect: { text: "text-amber-400", bg: "bg-amber-950", border: "border-amber-800", dot: "bg-amber-400" },
  Respond: { text: "text-rose-400", bg: "bg-rose-950", border: "border-rose-800", dot: "bg-rose-400" },
  Recover: { text: "text-cyan-400", bg: "bg-cyan-950", border: "border-cyan-800", dot: "bg-cyan-400" },
}

export const SEVERITY_COLORS: Record<Severity, { text: string; bg: string; border: string }> = {
  Critical: { text: "text-rose-400", bg: "bg-rose-950", border: "border-rose-800" },
  High: { text: "text-amber-400", bg: "bg-amber-950", border: "border-amber-800" },
  Medium: { text: "text-zinc-300", bg: "bg-zinc-800", border: "border-zinc-700" },
  Low: { text: "text-emerald-400", bg: "bg-emerald-950", border: "border-emerald-800" },
}

import Anthropic from "@anthropic-ai/sdk";

export interface LeadInput {
  company: string;
  website?: string;
  service: string;
  budget?: string;
  goal: string;
}

export interface QualificationResult {
  qualification: "High" | "Medium" | "Low";
  reasoning: string;
  missingInfo: string[];
  nextAction: string;
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an experienced B2B sales qualification analyst. \
You review inbound leads submitted through a "get in touch" form and give the \
sales team a fast, honest first read — the way a seasoned rep would triage a \
new inquiry before deciding whether to spend time on it.

Judge the lead on signals like:
- Budget realism: is a budget given, and is it plausible for the service requested?
- Specificity: vague, generic answers ("just exploring", "not sure") are weaker \
signals than concrete goals, timelines, or numbers.
- Fit: does the requested service match what a normal agency/vendor would offer, \
and does the goal make sense alongside it?
- Completeness: missing fields (especially budget or goal) reduce confidence and \
should be called out, not ignored or guessed at.

Be direct and concise. Do not be flattering or overly generous — a lead with no \
budget and a vague goal should be rated Low even if the company name sounds real.

Respond ONLY with a single JSON object, no prose before or after it, matching \
exactly this shape:
{
  "qualification": "High" | "Medium" | "Low",
  "reasoning": "2-3 sentences explaining the rating, referencing specific inputs",
  "missingInfo": ["short phrase", "short phrase"],
  "nextAction": "one concrete, specific recommended next step for the sales rep"
}

"missingInfo" should list concrete fields or details that would sharpen the \
qualification (e.g. "No budget provided", "Timeline not specified"). Return an \
empty array if nothing meaningful is missing.`;

function buildUserMessage(lead: LeadInput): string {
  return [
    `Company: ${lead.company}`,
    `Website: ${lead.website || "(not provided)"}`,
    `Service requested: ${lead.service}`,
    `Budget: ${lead.budget || "(not provided)"}`,
    `Goal: ${lead.goal}`,
  ].join("\n");
}

/**
 * Sends a lead's form submission to Claude and returns a structured
 * qualification. Throws on network/API failure or malformed model output —
 * callers are expected to catch and surface a user-facing error.
 */
export async function qualifyLead(lead: LeadInput): Promise<QualificationResult> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 600,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserMessage(lead) }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Model returned no text content.");
  }

  // Model is instructed to return raw JSON, but strip code fences defensively
  // in case it wraps the response in ```json ... ```.
  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Could not parse model response as JSON.");
  }

  if (!isValidResult(parsed)) {
    throw new Error("Model response did not match the expected shape.");
  }

  return parsed;
}

function isValidResult(value: unknown): value is QualificationResult {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.qualification === "High" || v.qualification === "Medium" || v.qualification === "Low") &&
    typeof v.reasoning === "string" &&
    Array.isArray(v.missingInfo) &&
    v.missingInfo.every((item) => typeof item === "string") &&
    typeof v.nextAction === "string"
  );
}

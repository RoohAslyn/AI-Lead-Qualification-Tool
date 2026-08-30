import { GoogleGenerativeAI, SchemaType, ResponseSchema } from "@google/generative-ai";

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

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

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

"missingInfo" should list concrete fields or details that would sharpen the \
qualification (e.g. "No budget provided", "Timeline not specified"). Return an \
empty array if nothing meaningful is missing.`;

// Gemini's structured-output mode: instead of asking the model to return raw
// JSON text and hoping it complies, we declare the exact shape we want and
// the API guarantees a matching response — no fence-stripping or "did it
// actually return valid JSON" defensive parsing needed.
const responseSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    qualification: {
      type: SchemaType.STRING,
      enum: ["High", "Medium", "Low"],
    },
    reasoning: {
      type: SchemaType.STRING,
      description: "2-3 sentences explaining the rating, referencing specific inputs",
    },
    missingInfo: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    nextAction: {
      type: SchemaType.STRING,
      description: "One concrete, specific recommended next step for the sales rep",
    },
  },
  required: ["qualification", "reasoning", "missingInfo", "nextAction"],
}

const model = genAI.getGenerativeModel({
  model: "gemini-3.6-flash",
  systemInstruction: SYSTEM_PROMPT,
  generationConfig: {
    responseMimeType: "application/json",
    responseSchema,
  },
});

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
 * Sends a lead's form submission to Gemini and returns a structured
 * qualification. Throws on network/API failure or malformed model output —
 * callers are expected to catch and surface a user-facing error.
 */
export async function qualifyLead(lead: LeadInput): Promise<QualificationResult> {
  const result = await model.generateContent(buildUserMessage(lead));
  const text = result.response.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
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

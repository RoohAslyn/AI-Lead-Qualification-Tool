"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface FormState {
  company: string;
  website: string;
  service: string;
  budget: string;
  goal: string;
}

interface QualificationResponse {
  id: string;
  qualification: "High" | "Medium" | "Low";
  reasoning: string;
  missingInfo: string[];
  nextAction: string;
}

const EMPTY_FORM: FormState = {
  company: "",
  website: "",
  service: "",
  budget: "",
  goal: "",
};

export default function QualifyPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [status, setStatus] = useState<
    "idle" | "loading" | "error" | "success"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<QualificationResponse | null>(null);

  function update(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((e) => ({ ...e, [field]: undefined }));
    }
  }

  function validateClientSide(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {};

    if (!form.company.trim()) {
      errors.company = "Company name is required.";
    }

    if (!form.service.trim()) {
      errors.service = "Service is required.";
    }

    if (!form.goal.trim()) {
      errors.goal = "Goal is required.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setResult(null);

    if (!validateClientSide()) return;

    setStatus("loading");

    try {
      const res = await fetch("/api/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(
          data.error || "Something went wrong. Please try again."
        );
        return;
      }

      setResult(data);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Couldn't reach the server. Check your connection and try again."
      );
    }
  }

  return (
    <main className="page">
      <div className="layout">
        <header className="header">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            Inbound lead intake
          </div>

          <h1>Qualify a lead</h1>

          <p className="subhead">
            Enter what the prospect told you. Gemini reviews it like an
            experienced rep and returns a qualification, its reasoning,
            what&rsquo;s missing, and what to do next.
          </p>

          <button
            type="button"
            className="back-link"
            style={{ marginTop: 0 }}
            onClick={() => {
              router.push("/");
              router.refresh();
            }}
          >
            ← Back to dashboard
          </button>
        </header>

        <div className="main-col">
          <form className="panel" onSubmit={handleSubmit} noValidate>
            {status === "error" && (
              <div className="form-error">{errorMessage}</div>
            )}

            <div className="field-row">
              <div className="field">
                <label htmlFor="company">Company</label>

                <input
                  id="company"
                  type="text"
                  placeholder="Sunrise Bakery Co."
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                  aria-invalid={!!fieldErrors.company}
                  disabled={status === "loading"}
                />

                {fieldErrors.company && (
                  <div className="field-error">{fieldErrors.company}</div>
                )}
              </div>

              <div className="field">
                <label htmlFor="website">
                  Website <span className="optional">(optional)</span>
                </label>

                <input
                  id="website"
                  type="text"
                  placeholder="sunrisebakery.com"
                  value={form.website}
                  onChange={(e) => update("website", e.target.value)}
                  disabled={status === "loading"}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="service">Service requested</label>

                <input
                  id="service"
                  type="text"
                  placeholder="E-commerce website redesign"
                  value={form.service}
                  onChange={(e) => update("service", e.target.value)}
                  aria-invalid={!!fieldErrors.service}
                  disabled={status === "loading"}
                />

                {fieldErrors.service && (
                  <div className="field-error">{fieldErrors.service}</div>
                )}
              </div>

              <div className="field">
                <label htmlFor="budget">
                  Budget <span className="optional">(optional)</span>
                </label>

                <input
                  id="budget"
                  type="text"
                  placeholder="$5,000"
                  value={form.budget}
                  onChange={(e) => update("budget", e.target.value)}
                  disabled={status === "loading"}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="goal">Goal</label>

              <textarea
                id="goal"
                placeholder="Sell cakes online and launch the store within 2 months."
                value={form.goal}
                onChange={(e) => update("goal", e.target.value)}
                aria-invalid={!!fieldErrors.goal}
                disabled={status === "loading"}
              />

              {fieldErrors.goal && (
                <div className="field-error">{fieldErrors.goal}</div>
              )}
            </div>

            <div className="submit-row">
              <button
                type="submit"
                className="submit"
                disabled={status === "loading"}
              >
                {status === "loading" && <span className="spinner" />}

                {status === "loading"
                  ? "Analyzing lead…"
                  : "Qualify lead"}
              </button>

              {status === "loading" && (
                <span className="loading-note">
                  Sending to Gemini for review
                </span>
              )}
            </div>
          </form>

          {result && (
            <section
              className={`panel result-panel ${result.qualification}`}
              aria-live="polite"
            >
              <div className="result-header">
                <div>
                  <div className="result-eyebrow">
                    Qualification result
                  </div>

                  <h2 className="result-company">{form.company}</h2>
                </div>

                <span className={`badge ${result.qualification}`}>
                  <span className="badge-dot" />
                  {result.qualification}
                </span>
              </div>

              <div className="result-section">
                <div className="result-label">Reasoning</div>

                <p className="result-text">{result.reasoning}</p>
              </div>

              <div className="result-section">
                <div className="result-label">
                  Missing information
                </div>

                {result.missingInfo.length > 0 ? (
                  <ul className="missing-list">
                    {result.missingInfo.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="missing-empty">
                    Nothing notable — the submission was complete.
                  </div>
                )}
              </div>

              <div className="result-section">
                <div className="result-label">
                  Recommended next action
                </div>

                <div className="next-action">
                  {result.nextAction}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}



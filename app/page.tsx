import Link from "next/link";
import { getAllLeads, getLeadCounts } from "@/lib/leads";

// Always fetch fresh data — the dashboard should never show stale leads.
export const dynamic = "force-dynamic";
export const revalidate = 0;

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default async function Home() {
  const [leads, counts] = await Promise.all([
    getAllLeads(),
    getLeadCounts(),
  ]);

  return (
    <main className="page">
      <section className="hero">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          AI-powered lead qualification
        </div>

        <h1 className="hero-title">AI Lead Qualification Tool</h1>

        <p className="hero-subhead">
          Enter what an inbound prospect told you — company, service, budget,
          goal — and Gemini reviews it the way an experienced sales rep would:
          a High, Medium, or Low qualification, its reasoning, what&rsquo;s
          missing, and the recommended next step. Every result is logged below.
        </p>

        <Link href="/qualify" className="hero-cta">
          + Qualify a new lead
        </Link>
      </section>

      <section className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{counts.total}</div>
          <div className="stat-label">Total leads</div>
        </div>

        <div className="stat-card stat-High">
          <div className="stat-value">{counts.high}</div>
          <div className="stat-label">
            <span className="badge-dot High" /> High
          </div>
        </div>

        <div className="stat-card stat-Medium">
          <div className="stat-value">{counts.medium}</div>
          <div className="stat-label">
            <span className="badge-dot Medium" /> Medium
          </div>
        </div>

        <div className="stat-card stat-Low">
          <div className="stat-value">{counts.low}</div>
          <div className="stat-label">
            <span className="badge-dot Low" /> Low
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <h2 className="section-heading">Recent leads</h2>

        {leads.length === 0 ? (
          <div className="panel empty-state">
            <p className="result-text">
              No leads qualified yet. Click &ldquo;Qualify a new lead&rdquo;
              above to submit the first one.
            </p>
          </div>
        ) : (
          <div className="lead-list">
            {leads.map((lead) => (
              <section
                key={lead.id}
                className={`panel result-panel ${lead.qualification}`}
              >
                <div className="result-header">
                  <div>
                    <div className="result-eyebrow">
                      {formatDate(lead.createdAt)}
                    </div>

                    <h3 className="result-company">{lead.company}</h3>
                  </div>

                  <span className={`badge ${lead.qualification}`}>
                    <span className="badge-dot" />
                    {lead.qualification}
                  </span>
                </div>

                <div className="lead-inputs">
                  <div className="lead-input-item">
                    <span className="lead-input-label">Service</span>
                    {lead.service}
                  </div>

                  <div className="lead-input-item">
                    <span className="lead-input-label">Budget</span>
                    {lead.budget || "—"}
                  </div>

                  <div className="lead-input-item">
                    <span className="lead-input-label">Website</span>
                    {lead.website || "—"}
                  </div>
                </div>

                <div className="result-section">
                  <div className="result-label">Goal</div>
                  <p className="result-text">{lead.goal}</p>
                </div>

                <div className="result-section">
                  <div className="result-label">Reasoning</div>
                  <p className="result-text">{lead.reasoning}</p>
                </div>

                <div className="result-section">
                  <div className="result-label">
                    Missing information
                  </div>

                  {lead.missingInfo.length > 0 ? (
                    <ul className="missing-list">
                      {lead.missingInfo.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="missing-empty">
                      Nothing notable.
                    </div>
                  )}
                </div>

                <div className="result-section">
                  <div className="result-label">
                    Recommended next action
                  </div>

                  <div className="next-action">
                    {lead.nextAction}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
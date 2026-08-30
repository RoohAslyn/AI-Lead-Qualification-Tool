import Link from "next/link";
import { getAllLeads, getLeadCounts } from "@/lib/leads";

// Always fetch fresh data — this dashboard should never show stale/cached leads.
export const dynamic = "force-dynamic";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default async function LeadsPage() {
  const [leads, counts] = await Promise.all([getAllLeads(), getLeadCounts()]);

  return (
    <main className="page">
      <div className="layout">
        <header className="header">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            Lead history
          </div>
          <h1>Dashboard</h1>
          <p className="subhead">
            Every lead qualified so far, newest first, with the full breakdown Claude
            returned for each one.
          </p>

          <div className="counts-panel">
            <div className="counts-row">
              <span className="counts-label">
                <span className="badge-dot High" /> High
              </span>
              <span className="counts-value">{counts.high}</span>
            </div>
            <div className="counts-row">
              <span className="counts-label">
                <span className="badge-dot Medium" /> Medium
              </span>
              <span className="counts-value">{counts.medium}</span>
            </div>
            <div className="counts-row">
              <span className="counts-label">
                <span className="badge-dot Low" /> Low
              </span>
              <span className="counts-value">{counts.low}</span>
            </div>
            <div className="counts-row counts-total">
              <span className="counts-label">Total</span>
              <span className="counts-value">{counts.total}</span>
            </div>
          </div>

          <Link href="/" className="back-link">
            ← Qualify a new lead
          </Link>
        </header>

        <div className="main-col">
          {leads.length === 0 ? (
            <div className="panel empty-state">
              <p className="result-text">
                No leads qualified yet. Submissions will appear here as soon as someone
                fills out the form.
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
                      <div className="result-eyebrow">{formatDate(lead.createdAt)}</div>
                      <h2 className="result-company">{lead.company}</h2>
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
                    <div className="result-label">Missing information</div>
                    {lead.missingInfo.length > 0 ? (
                      <ul className="missing-list">
                        {lead.missingInfo.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="missing-empty">Nothing notable.</div>
                    )}
                  </div>

                  <div className="result-section">
                    <div className="result-label">Recommended next action</div>
                    <div className="next-action">{lead.nextAction}</div>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function UpdatesMethodologyPage() {
  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">METHODOLOGY &amp; DATA GOVERNANCE</span>
        <h1>Sources, Verification &amp; Provenance</h1>
        <p className="ap-hero-lead">
          APDI separates curated encyclopedic/official records, APTDC tourism directories, verified database entries,
          and unverified media/AI extraction leads.
        </p>
        <div className="ap-hero-actions">
          <Link href="/" className="ap-btn ap-btn-primary">
            ← Back to AP Portal
          </Link>
          <Link href="/reports" className="ap-btn">
            Browse Source Library →
          </Link>
        </div>
      </section>

      <div className="ap-grid-3">
        <article className="ap-card" style={{ padding: 22 }}>
          <span className="ap-card-meta">01 · CLAIMS &amp; STAGES</span>
          <h3>Proposals vs Realized Outcomes</h3>
          <p>
            MoUs and proposed investments are not actual expenditure. Projected employment is distinct from documented
            jobs created, and project stages (announced, grounded, operational) are tracked separately from editorial
            verification.
          </p>
        </article>
        <article className="ap-card" style={{ padding: 22 }}>
          <span className="ap-card-meta">02 · SATELLITE &amp; GIS</span>
          <h3>Satellite Imagery &amp; Boundaries</h3>
          <p>
            Esri World Imagery satellite tiles are aligned via Web Mercator projection to the 26-polygon district boundary
            GeoJSON, alongside full dossiers for all 28 administrative districts including Markapuram and Polavaram.
          </p>
        </article>
        <article className="ap-card" style={{ padding: 22 }}>
          <span className="ap-card-meta">03 · TOURISM &amp; AI AGENTS</span>
          <h3>APTDC &amp; Multi-Agent Grounding</h3>
          <p>
            Tourism routes link directly to the official APTDC portal (tourism.ap.gov.in). Multi-agent AI responses tag
            every evidence card with its source provenance.
          </p>
        </article>
      </div>
    </main>
  );
}

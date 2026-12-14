"use client";

import { useEffect, useState } from "react";
import { useDistrictFilter } from "./DistrictContext";

type Evidence = { title: string; url: string; published_on: string | null };
type Item = {
  id: string;
  title: string;
  summary: string;
  district: string | null;
  stage: string;
  source: Evidence;
  corroborating_sources?: Evidence[];
  recorded_at: string | null;
};
type Section = { category: string; items: Item[] };
type Briefing = {
  id: number;
  report_date: string;
  status: string;
  published_at: string | null;
  content: { sections: Section[]; methodology: string };
};
type Payload = { items: Briefing[]; count: number };

function safeHttpUrl(url: string): boolean {
  try {
    return ["https:", "http:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "long",
  timeZone: "Asia/Kolkata",
});
function reportDate(value: string) {
  return dateFormat.format(new Date(value + "T00:00:00+05:30"));
}

export default function BriefingHistory() {
  const { selectedDistrict } = useDistrictFilter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/briefings", { signal: controller.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Briefing API is unavailable");
        return r.json();
      })
      .then((payload: Payload) => {
        if (!Array.isArray(payload.items)) throw new Error("Invalid briefing response");
        setData(payload);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message || "Could not load briefings");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const active = data?.items.find((b) => b.report_date === selected) ?? data?.items[0];

  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">PUBLISHED EDITIONS · TWO-SOURCE CORROBORATED</span>
        <h1>Daily Andhra Pradesh Briefing Archive</h1>
        <p className="ap-hero-lead">
          {selectedDistrict
            ? `Filtered to ${selectedDistrict} items inside published editions.`
            : "Read source-backed daily briefings across Andhra Pradesh."}
        </p>
      </section>

      {loading && (
        <div className="ap-card" style={{ padding: 24 }}>
          <p role="status" style={{ margin: 0 }}>
            Loading briefing editions…
          </p>
        </div>
      )}
      {error && (
        <div className="ap-card" style={{ padding: 24 }}>
          <p role="alert" style={{ margin: 0, color: "#b91c1c" }}>
            {error} — Start the FastAPI backend to load stored briefing editions, or view live publisher updates on the News Pulse page.
          </p>
        </div>
      )}
      {!loading && !error && !active && (
        <div className="ap-card" style={{ padding: 24 }}>
          <p style={{ margin: 0 }}>No editions have been published yet.</p>
        </div>
      )}

      {active && (
        <article className="ap-card" style={{ padding: 24 }}>
          <header style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0 }}>{reportDate(active.report_date)}</h2>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
                {active.content.sections.reduce((count, section) => count + section.items.length, 0)} verified updates
              </p>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700 }}>
              Edition
              <select className="ap-select" value={active.report_date} onChange={(e) => setSelected(e.target.value)}>
                {data?.items.map((b) => (
                  <option key={b.id} value={b.report_date}>
                    {reportDate(b.report_date)}
                  </option>
                ))}
              </select>
            </label>
          </header>

          <details style={{ marginBottom: 18 }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13 }}>About this edition</summary>
            <p style={{ fontSize: 13, color: "#475569" }}>{active.content.methodology}</p>
          </details>

          {active.content.sections.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !selectedDistrict || (item.district || "").toLowerCase() === selectedDistrict.toLowerCase()
            );
            return (
              <section key={section.category} style={{ marginTop: 18 }}>
                <h3 style={{ textTransform: "capitalize", marginBottom: 10 }}>
                  {section.category} ({visibleItems.length})
                </h3>
                {visibleItems.length === 0 ? (
                  <p style={{ fontSize: 13, color: "#64748b" }}>No entries for {selectedDistrict} in this category.</p>
                ) : (
                  <div className="ap-grid-2">
                    {visibleItems.map((item) => (
                      <div key={item.id} className="ap-card" style={{ padding: 16 }}>
                        <span className="ap-card-meta">
                          {item.district || "District unspecified"} · {item.stage.replaceAll("_", " ")}
                        </span>
                        <h4 style={{ margin: "6px 0" }}>{item.title}</h4>
                        <p style={{ fontSize: 13, color: "#475569" }}>{item.summary}</p>
                        <ul style={{ paddingLeft: 18, margin: "8px 0 0", fontSize: 12 }}>
                          {[item.source, ...(item.corroborating_sources ?? [])]
                            .filter((source) => safeHttpUrl(source.url))
                            .map((source) => (
                              <li key={source.url}>
                                <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: "#0f766e", fontWeight: 700 }}>
                                  {source.title || "Original source"} ↗
                                </a>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </article>
      )}
    </main>
  );
}

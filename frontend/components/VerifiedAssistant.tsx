"use client";

import { useState } from "react";
import { useDistrictFilter } from "./DistrictContext";
import { safeExternal } from "../lib/liveFeed";

type Item = {
  id: string;
  title: string;
  summary: string;
  district: string | null;
  stage: string;
  source: { title: string; url: string; published_on: string | null };
};
type Answer = { answer: string; items: Item[]; notice: string };

export default function VerifiedAssistant() {
  const { selectedDistrict } = useDistrictFilter();
  const [q, setQ] = useState("");
  const [data, setData] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setData(null);
    try {
      const payloadQuestion = selectedDistrict && !q.toLowerCase().includes(selectedDistrict.toLowerCase())
        ? `${q} ${selectedDistrict}`
        : q;
      const r = await fetch("/api/ask-verified", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: payloadQuestion }),
      });
      const body = await r.json();
      if (!r.ok) throw Error(body.detail || "Assistant unavailable");
      setData(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">VERIFIED DATABASE RETRIEVAL</span>
        <h1>Ask Verified AP Intelligence</h1>
        <p className="ap-hero-lead">
          Query reviewed, source-linked backend records{selectedDistrict ? ` (scoped to ${selectedDistrict})` : ""}.
        </p>
        <form onSubmit={ask} className="ap-hero-prompt" style={{ maxWidth: 680 }}>
          <input
            aria-label="Question"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            minLength={5}
            maxLength={400}
            placeholder="Which projects are grounded in Visakhapatnam?"
          />
          <button disabled={busy || q.trim().length < 5}>{busy ? "Searching…" : "Ask"}</button>
        </form>
      </section>

      {error && (
        <div className="ap-card" style={{ padding: 20 }}>
          <p role="alert" style={{ margin: 0, color: "#b91c1c" }}>{error}</p>
        </div>
      )}

      {data && (
        <section aria-live="polite" style={{ display: "grid", gap: 14 }}>
          <div className="ap-card" style={{ padding: 20 }}>
            <h2 style={{ margin: "0 0 6px" }}>Evidence-backed results</h2>
            <p style={{ margin: 0 }}>{data.answer}</p>
            <p style={{ fontSize: 12, color: "#64748b", margin: "6px 0 0" }}>{data.notice}</p>
          </div>
          <div className="ap-grid-2">
            {data.items.map((x) => {
              const ext = safeExternal(x.source.url);
              return (
                <article key={x.id} className="ap-card" style={{ padding: 20 }}>
                  <span className="ap-card-meta">
                    {x.district || "Statewide"} · {x.stage}
                  </span>
                  <h3 style={{ margin: "6px 0" }}>{x.title}</h3>
                  <p>{x.summary}</p>
                  <div className="ap-card-foot">
                    <span>{x.source.published_on || "Date unlisted"}</span>
                    {ext ? (
                      <a href={ext} target="_blank" rel="noopener noreferrer">
                        {x.source.title || "Original source"} ↗
                      </a>
                    ) : (
                      <span>Source unavailable</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

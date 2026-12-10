"use client";

import {useEffect, useState} from "react";
import "./evidence-desk.css";

type Evidence = {title: string; url: string; published_on: string | null};
type Item = {id: string; title: string; summary: string; district: string | null;
  stage: string; source: Evidence; corroborating_sources?: Evidence[]; recorded_at: string | null};
type Section = {category: string; items: Item[]};
type Briefing = {id: number; report_date: string; status: string; published_at: string | null;
  content: {sections: Section[]; methodology: string}};
type Payload = {items: Briefing[]; count: number};

function safeHttpUrl(url: string): boolean {
  try {return ["https:", "http:"].includes(new URL(url).protocol);} catch {return false;}
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "long", timeZone: "Asia/Kolkata",
});
function reportDate(value: string) {
  return dateFormat.format(new Date(value + "T00:00:00+05:30"));
}

export default function BriefingHistory() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/briefings", {signal: controller.signal, cache: "no-store"})
      .then(async r => {if (!r.ok) throw new Error("Briefing API is unavailable"); return r.json();})
      .then((payload: Payload) => {
        if (!Array.isArray(payload.items)) throw new Error("Invalid briefing response");
        setData(payload);
      })
      .catch(e => {if (!controller.signal.aborted) setError(e.message || "Could not load briefings");})
      .finally(() => {if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  }, []);
  const active = data?.items.find(b => b.report_date === selected) ?? data?.items[0];
  return <main className="apdi-evidence-desk">
    <h1>Daily AP briefing</h1>
    {loading && <p role="status">Loading editions…</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && !active && <p>No editions have been published yet.</p>}
    {active && <article className="apdi-edition">
      <header className="apdi-edition-bar">
        <div>
          <h2>{reportDate(active.report_date)}</h2>
          <p>{active.content.sections.reduce((count, section) => count + section.items.length, 0)} verified updates</p>
        </div>
        <label>Edition
          <select value={active.report_date} onChange={e => setSelected(e.target.value)}>
            {data?.items.map(b => <option key={b.id} value={b.report_date}>{reportDate(b.report_date)}</option>)}
          </select>
        </label>
      </header>
      <details>
        <summary>About this edition</summary>
        <p>{active.content.methodology}</p>
      </details>
      {active.content.sections.map(section => <section key={section.category}>
        <h3>{section.category} ({section.items.length})</h3>
        {section.items.map(item => <div className="apdi-edition-record" key={item.id}>
          <h4>{item.title}</h4>
          <p className="apdi-edition-meta">{item.district || "District unspecified"} · {item.stage.replaceAll("_", " ")}</p>
          <p>{item.summary}</p>
          <ul className="apdi-edition-sources" aria-label="Evidence sources">
            {[item.source, ...(item.corroborating_sources ?? [])].filter(source => safeHttpUrl(source.url)).map(source =>
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title || "Original source"}</a>
                {source.published_on && <span className="apdi-edition-meta"> · {reportDate(source.published_on)}</span>}
              </li>
            )}
          </ul>
        </div>)}
      </section>)}
    </article>}
  </main>;
}

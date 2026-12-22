'use client';

import Link from 'next/link';
import { FormEvent, useMemo, useState, useSyncExternalStore } from 'react';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import { allocateDelimitationSeats } from '../lib/apDemographics';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';

type NoteEntry = {
  id: string;
  title: string;
  district: string;
  body: string;
  createdAt: string;
};

const STORAGE_NOTES = 'apdi:research-notes';
const NOTE_EVENT = 'apdi:notes-change';

function subscribeNotes(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener(NOTE_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(NOTE_EVENT, cb);
  };
}

function readNotesRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_NOTES) || '[]';
  } catch {
    return '[]';
  }
}

export default function ResearchNotebookPanel() {
  const { selectedDistrict, setSelectedDistrict, watchlist, toggleWatchlist, showToast } = useDistrictFilter();
  const rawNotes = useSyncExternalStore(subscribeNotes, readNotesRaw, () => '[]');
  const notes = useMemo<NoteEntry[]>(() => {
    try {
      const parsed = JSON.parse(rawNotes);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawNotes]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  function saveNotes(next: NoteEntry[]) {
    try {
      window.localStorage.setItem(STORAGE_NOTES, JSON.stringify(next));
      window.dispatchEvent(new Event(NOTE_EVENT));
    } catch {}
  }

  function handleAddNote(e: FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    const item: NoteEntry = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      district: selectedDistrict || 'Statewide AP',
      body: noteBody.trim(),
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    saveNotes([item, ...notes]);
    setNoteTitle('');
    setNoteBody('');
    showToast(`Saved note "${item.title}"`);
  }

  const delimStats = useMemo(() => allocateDelimitationSeats('expansion-50', 263), []);
  const activeDossier = DISTRICT_DOSSIERS.find((d) => d.name === (selectedDistrict || 'Visakhapatnam')) || DISTRICT_DOSSIERS[0];
  const activeDelim = delimStats.find((d) => d.district === activeDossier.name);

  function exportMarkdown() {
    const md = [
      `# Andhra Pradesh Custom Research Dossier`,
      `Generated: ${new Date().toISOString()}`,
      `Active Focus District: ${selectedDistrict || 'All 28 Districts'}`,
      ``,
      `## Bookmarked Watchlist Items (${watchlist.length})`,
      ...watchlist.map((w) => `- **${w.kind}**: ${w.title} (${w.href})`),
      ``,
      `## District Census & Delimitation Snapshot (${activeDossier.name})`,
      `- Region: ${activeDossier.region} | HQ: ${activeDossier.hq}`,
      `- Population (2011 -> 2026 est): ${activeDelim?.pop2011Lakh}L -> ${activeDelim?.popNowLakh}L`,
      `- Assembly Seats (2024 -> 263 50% Exp est): ${activeDelim?.currentMlaSeats} -> ${activeDelim?.projectedSeats}`,
      `- Future Vision: ${activeDossier.future}`,
      ``,
      `## Personal Research Notes (${notes.length})`,
      ...notes.flatMap((n) => [`### ${n.title} (${n.district} · ${n.createdAt})`, n.body, ``]),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apdi-research-dossier-${(selectedDistrict || 'statewide').toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Research Notebook Markdown');
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="ap-card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="ap-eyebrow">WATCHLIST &amp; RESEARCH DOSSIER COMPILER</span>
          <h3 style={{ margin: '2px 0 0', fontSize: 20 }}>Focus: {activeDossier.name} ({watchlist.length} pinned · {notes.length} notes)</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <AudioBriefButton
            label="Listen Summary"
            text={`Notebook holds ${watchlist.length} watchlist items and ${notes.length} research notes for ${activeDossier.name}.`}
          />
          <button type="button" onClick={() => window.print()} className="ap-btn ap-btn-teal no-print">
            Print / PDF
          </button>
          <button type="button" onClick={exportMarkdown} className="ap-btn no-print">
            Export .md
          </button>
        </div>
      </div>

      <section className="ap-grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleAddNote} className="ap-card no-print" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <span className="ap-card-meta">ADD CUSTOM RESEARCH NOTE</span>
            <input
              aria-label="Note title"
              placeholder="Note title (e.g. Bhogapuram & Pudimadaka Synergy)"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="ap-input"
              required
            />
            <textarea
              aria-label="Note body"
              rows={4}
              placeholder="Write analysis, observations, or policy notes..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              className="ap-input"
              style={{ resize: 'vertical' }}
              required
            />
            <button type="submit" className="ap-btn ap-btn-teal">
              + Save Note to Dossier
            </button>
          </form>

          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <span className="ap-card-meta">SAVED NOTES ({notes.length})</span>
            {notes.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>No personal notes saved yet.</p>
            ) : (
              notes.map((n) => (
                <article key={n.id} style={{ padding: 14, borderRadius: 10, border: '1px solid var(--ap-line)', display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 14.5 }}>{n.title}</strong>
                    <button
                      type="button"
                      className="ap-chip-btn no-print"
                      style={{ padding: '2px 8px', fontSize: 11 }}
                      onClick={() => saveNotes(notes.filter((x) => x.id !== n.id))}
                    >
                      Delete
                    </button>
                  </div>
                  <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>{n.district} · {n.createdAt}</small>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', whiteSpace: 'pre-line', lineHeight: 1.55 }}>{n.body}</p>
                </article>
              ))
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 18 }}>
          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <span className="ap-card-meta">PINNED WATCHLIST ITEMS ({watchlist.length})</span>
            {watchlist.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
                Bookmark districts or projects anywhere on APDI to pin them here.{' '}
                <Link href="/districts" style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
                  Explore 28 Districts →
                </Link>
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {watchlist.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--ap-line)',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--ap-teal-dark)', display: 'block' }}>
                        {w.kind.toUpperCase()}
                      </span>
                      <Link
                        href={w.href}
                        onClick={() => {
                          if (w.kind === 'District') setSelectedDistrict(w.title);
                        }}
                        style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ap-ink)' }}
                      >
                        {w.title} →
                      </Link>
                    </div>
                    <button type="button" className="ap-chip-btn no-print" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => toggleWatchlist(w)}>
                      Remove ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 10 }}>
            <span className="ap-card-meta">DOSSIER SNAPSHOT INCLUDED IN PDF</span>
            <h3 style={{ margin: 0 }}>{activeDossier.name} ({activeDossier.hq} HQ)</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
              <strong>2047 Future Growth:</strong> {activeDossier.future}
            </p>
            {activeDelim && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5 }}>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid var(--ap-line)' }}>
                  <div style={{ color: 'var(--ap-muted)', fontSize: 10.5, fontWeight: 700 }}>POPULATION (2011 → 2026)</div>
                  <strong>{activeDelim.pop2011Lakh}L → {activeDelim.popNowLakh}L</strong>
                </div>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid var(--ap-line)' }}>
                  <div style={{ color: 'var(--ap-muted)', fontSize: 10.5, fontWeight: 700 }}>50% DELIMITATION (175 → 263)</div>
                  <strong>{activeDelim.currentMlaSeats} → {activeDelim.projectedSeats} MLAs</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

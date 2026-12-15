'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useMemo, useState, useSyncExternalStore } from 'react';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import { allocateDelimitationSeats } from '../../lib/apDemographics';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';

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

export default function ResearchNotebookPage() {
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
    showToast(`✓ Saved research note "${item.title}"`);
  }

  const delimStats = useMemo(() => allocateDelimitationSeats('reorg-225', 225), []);
  const watchedDistricts = watchlist.filter((w) => w.kind === 'District');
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
      `- Assembly Seats (2024 -> 225 est): ${activeDelim?.currentMlaSeats} -> ${activeDelim?.projectedSeats}`,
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
    showToast('✓ Exported Custom Research Notebook Markdown');
  }

  return (
    <main className="ap-portal">
      {/* Visual Hero Banner */}
      <section
        className="ap-sat-banner"
        style={{
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="Saved AP Watchlist & Dossiers" href="/sources" />
            <SourceBadge tier="Statutory Dataset" label="2011 Census & Delimitation Context" href="/constituencies" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            CUSTOM RESEARCH NOTEBOOK · PDF &amp; MARKDOWN REPORT BUILDER
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            My AP Research Notebook &amp; PDF Dossier
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '64ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Compile your bookmarked AP districts, schemes, AI insights, and personal notes into a structured executive dossier — exportable cleanly to PDF or Markdown.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton
              label="Listen Dossier Summary"
              text={`Your APDI Research Notebook holds ${watchlist.length} bookmarked watchlist items and ${notes.length} custom research notes. Active dossier focus is ${activeDossier.name} in ${activeDossier.region}.`}
            />
            <button type="button" onClick={() => window.print()} className="ap-btn ap-btn-teal no-print">
              🖨 Print / Export Custom PDF
            </button>
            <button type="button" onClick={exportMarkdown} className="ap-btn no-print">
              ⬇ Export Markdown (.md)
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, height: 215, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)' }}>
          <Image
            src={selectedDistrict ? getDistrictMedia(selectedDistrict, activeDossier.region) : AP_MEDIA.lepakshiHeritage}
            alt="Research Dossier Cover"
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            style={{ objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,14,23,0.84), transparent 55%)', display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
              Focus Dossier: {activeDossier.name} ({activeDossier.region})
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <section className="ap-grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Add Note + Saved Notes */}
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
              placeholder="Write analysis, observations, investment numbers or policy notes..."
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
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
                No personal notes yet. Add notes above to compile them alongside your watchlisted items into your printable PDF dossier.
              </p>
            ) : (
              notes.map((n) => (
                <article key={n.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--ap-line)', display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 15 }}>{n.title}</strong>
                    <button
                      type="button"
                      className="ap-chip-btn no-print"
                      style={{ padding: '2px 8px', fontSize: 11 }}
                      onClick={() => saveNotes(notes.filter((x) => x.id !== n.id))}
                    >
                      Delete
                    </button>
                  </div>
                  <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
                    {n.district} · {n.createdAt}
                  </small>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', whiteSpace: 'pre-line', lineHeight: 1.55 }}>
                    {n.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Right: Watchlist Bookmarks + Active Dossier Print Snapshot */}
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
                    <button
                      type="button"
                      className="ap-chip-btn no-print"
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => toggleWatchlist(w)}
                    >
                      Remove ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Printable Dossier Snapshot Card */}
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
                  <div style={{ color: 'var(--ap-muted)', fontSize: 10.5, fontWeight: 700 }}>DELIMITATION (175 → 225)</div>
                  <strong>{activeDelim.currentMlaSeats} → {activeDelim.projectedSeats} MLAs</strong>
                </div>
              </div>
            )}
            {watchedDistricts.length > 0 && (
              <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                Bookmarked districts: {watchedDistricts.map((d) => d.title).join(', ')}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

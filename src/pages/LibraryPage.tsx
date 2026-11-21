import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Star, Upload, BookOpen, Trash2 } from 'lucide-react';
import { loadBuiltInManifest } from '@/content/contentLoader';
import {
  deleteCustomPassage,
  getAllPassageUserStates,
  getAllReadingProgress,
  getCustomPassages,
  saveCustomPassage,
  saveReadingProgress,
  togglePassageFavourite,
} from '@/storage/db';
import {
  cleanImportedText,
  detectLikelyLanguage,
  validateImportFile,
} from '@/features/library/textCleaner';
import { splitPassageIntoSegments } from '@/features/library/segmenter';
import type {
  LanguageCode,
  Passage,
  PassageCategory,
  PassageMetadata,
  ReadingProgress,
} from '@/types/schema';

const CATEGORIES: readonly PassageCategory[] = [
  'Everyday Life',
  'Technology',
  'Business',
  'Science',
  'Literature',
  'Quotes & Wisdom',
  'Language Learning',
  'Typing Skills',
];

type LibraryTab = 'explore' | 'my' | 'favourites' | 'continue' | 'import';

function ImportTextPanel(props: { readonly onImported: (passageId: string, lang: LanguageCode) => void }): React.JSX.Element {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [lang, setLang] = useState<LanguageCode>('en');
  const [category, setCategory] = useState<PassageCategory>('Technology');
  const [stripMd, setStripMd] = useState(true);
  const [splitLong, setSplitLong] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cleaned = useMemo(
    () =>
      cleanImportedText(rawText, {
        stripMarkdown: stripMd,
        removeExtraSpaces: true,
        fixLineBreaks: true,
        trimEmptyLines: true,
        normalisePunctuation: true,
      }),
    [rawText, stripMd],
  );

  const detectedLang = useMemo(() => (cleaned ? detectLikelyLanguage(cleaned) : lang), [cleaned, lang]);
  const langMismatch = cleaned.length > 20 && detectedLang !== lang;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImportFile(file.name, file.size);
    if (!check.ok) {
      setErrorMsg(check.message);
      return;
    }
    setErrorMsg(null);
    const content = await file.text();
    setRawText(content);
    if (!title) setTitle(file.name.replace(/\.(txt|md|markdown)$/i, ''));
    setLang(detectLikelyLanguage(content));
  };

  const handleSave = async (): Promise<void> => {
    if (!cleaned.trim()) {
      setErrorMsg('No valid text found. Please choose another file or paste some text.');
      return;
    }
    const id = `custom-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const passage: Passage = {
      id,
      title: title.trim() || 'Untitled Custom Text',
      language: lang,
      category,
      sourceType: 'custom',
      source: 'User Import',
      author: 'Local User',
      difficulty: 'normal',
      tags: ['custom'],
      characterCount: cleaned.length,
      estimatedDurationSeconds: Math.max(15, Math.round(cleaned.length / (lang === 'en' ? 4.2 : 1.5))),
      lengthBucket: cleaned.length > 600 ? 'long' : 'short',
      contentVersion: 1,
      contentHash: `${cleaned.length}-${cleaned.slice(0, 12)}`,
      previewSnippet: cleaned.slice(0, 110),
      content: cleaned,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await saveCustomPassage(passage);
    if (splitLong && cleaned.length > (lang === 'zh' ? 300 : 650)) {
      const segments = splitPassageIntoSegments(cleaned, lang);
      if (segments.length > 1) {
        await saveReadingProgress({
          id: `rp-${id}`,
          passageId: id,
          passageHash: passage.contentHash,
          totalSegments: segments.length,
          completedSegmentIndices: [],
          currentSegmentIndex: 0,
          segments,
          lastPractisedAt: nowIso,
          updatedAt: nowIso,
        });
      }
    }
    props.onImported(id, lang);
  };

  return (
    <div data-testid="import-panel" className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Upload .txt or .md File (Max 2 MB)</label>
          <input
            type="file"
            data-testid="import-file-input"
            onChange={(e) => void handleFileChange(e)}
            className="block w-full rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs"
          />
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            Supported: .txt, .md, .markdown. DOCX & PDF are not supported; paste text directly below.
          </p>
        </div>

        {errorMsg && (
          <div role="alert" data-testid="import-error" className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-400">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Or Paste Text</label>
          <textarea
            rows={7}
            data-testid="import-paste-textarea"
            value={rawText}
            onChange={(e) => {
              setErrorMsg(null);
              setRawText(e.target.value);
            }}
            placeholder="Paste English or Simplified Chinese practice text here..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={stripMd} onChange={(e) => setStripMd(e.target.checked)} />
            <span>Strip Markdown Formatting</span>
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={splitLong} onChange={(e) => setSplitLong(e.target.checked)} />
            <span>Split long text into practice parts</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Title</label>
              <input
                type="text"
                data-testid="import-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Article title"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Language</label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as LanguageCode)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 text-sm"
              >
                <option value="en">English</option>
                <option value="zh">Simplified Chinese</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PassageCategory)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 text-sm"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {langMismatch && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-[var(--accent-amber)]">
              Detected text appears to be {detectedLang === 'zh' ? 'Chinese' : 'English'}. Consider switching language.
            </div>
          )}

          <div>
            <div className="mb-1 text-xs font-semibold text-[var(--text-secondary)]">
              Cleaned Preview ({cleaned.length} chars)
            </div>
            <div className="max-h-44 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {cleaned || 'Cleaned preview will appear here...'}
            </div>
          </div>
        </div>

        <button
          type="button"
          data-testid="import-save-btn"
          onClick={() => void handleSave()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950"
        >
          <Upload className="h-4 w-4" />
          <span>Save to My Library & Start Typing</span>
        </button>
      </div>
    </div>
  );
}

export function LibraryPage(): React.JSX.Element {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as LibraryTab) || 'explore';

  const [builtIn, setBuiltIn] = useState<readonly PassageMetadata[]>([]);
  const [custom, setCustom] = useState<Passage[]>([]);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [readingList, setReadingList] = useState<ReadingProgress[]>([]);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | LanguageCode>('all');
  const [catFilter, setCatFilter] = useState<'all' | PassageCategory>('all');

  const refreshLocal = async (): Promise<void> => {
    const [c, states, rp] = await Promise.all([
      getCustomPassages(),
      getAllPassageUserStates(),
      getAllReadingProgress(),
    ]);
    setCustom(c);
    setFavourites(new Set(states.filter((s) => s.isFavourite).map((s) => s.passageId)));
    setReadingList(rp);
  };

  useEffect(() => {
    void loadBuiltInManifest().then(setBuiltIn);
    void refreshLocal();
  }, []);

  const displayedList = useMemo(() => {
    const base: readonly PassageMetadata[] =
      activeTab === 'my'
        ? custom
        : activeTab === 'favourites'
          ? [...custom, ...builtIn].filter((p) => favourites.has(p.id))
          : builtIn;

    const q = search.trim().toLowerCase();
    return base.filter((p) => {
      if (langFilter !== 'all' && p.language !== langFilter) return false;
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (q && !`${p.title} ${p.author} ${p.source} ${p.previewSnippet}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeTab, builtIn, catFilter, custom, favourites, langFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Typing Library</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {builtIn.length} curated bilingual passages + your private local library.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {([
            ['explore', 'Explore Library'],
            ['my', `My Library (${custom.length})`],
            ['favourites', `Favourites (${favourites.size})`],
            ['continue', `Continue Reading (${readingList.length})`],
            ['import', '+ Import Text'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              data-testid={`library-tab-${key}`}
              onClick={() => setSearchParams({ tab: key })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                activeTab === key ? 'bg-[var(--accent-primary)] text-slate-950' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'import' ? (
        <ImportTextPanel
          onImported={(id, lang) => {
            void refreshLocal();
            navigate(`/play/classic?lang=${lang}&passageId=${id}`);
          }}
        />
      ) : activeTab === 'continue' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {readingList.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No multi-part long articles in progress yet.</p>
          ) : (
            readingList.map((rp) => {
              const p = custom.find((c) => c.id === rp.passageId);
              const pct = Math.round((rp.completedSegmentIndices.length / Math.max(1, rp.totalSegments)) * 100);
              return (
                <div key={rp.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{p?.title ?? rp.passageId}</h3>
                    <span className="text-xs font-semibold text-[var(--accent-primary)]">
                      Part {rp.currentSegmentIndex + 1} of {rp.totalSegments}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/play/classic?lang=${p?.language ?? 'en'}&passageId=${rp.passageId}&segment=${rp.currentSegmentIndex}`)}
                    className="mt-4 flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-slate-950"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Continue Typing Part {rp.currentSegmentIndex + 1}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                type="search"
                data-testid="library-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author, source..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              aria-label="Filter by language"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as 'all' | LanguageCode)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
            >
              <option value="all">All Languages</option>
              <option value="en">English</option>
              <option value="zh">Simplified Chinese</option>
            </select>
            <select
              aria-label="Filter by category"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'all' | PassageCategory)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayedList.slice(0, 36).map((p) => {
              const isFav = favourites.has(p.id);
              return (
                <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-snug">{p.title}</h3>
                      <button
                        type="button"
                        aria-label={`Toggle favourite for ${p.title}`}
                        onClick={() => void togglePassageFavourite(p.id).then(refreshLocal)}
                        className="text-[var(--text-secondary)] hover:text-[var(--accent-amber)]"
                      >
                        <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-semibold uppercase">
                        {p.language === 'en' ? 'EN' : 'ZH'}
                      </span>
                      <span className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5">{p.category}</span>
                      <span className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 capitalize">{p.difficulty}</span>
                      <span className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 tabular-nums">{p.characterCount} chars</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">{p.previewSnippet}</p>
                    <p className="mt-2 text-[11px] text-[var(--text-untyped)]">
                      {p.author} • {p.source}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/play/classic?lang=${p.language}&passageId=${p.id}`)}
                      className="flex-1 rounded-xl bg-[var(--accent-primary)] py-1.5 text-xs font-bold text-slate-950"
                    >
                      Start Typing
                    </button>
                    {p.sourceType === 'custom' && (
                      <button
                        type="button"
                        aria-label={`Delete ${p.title}`}
                        onClick={() => void deleteCustomPassage(p.id).then(refreshLocal)}
                        className="rounded-xl border border-[var(--border-subtle)] p-1.5 text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

import React, {useCallback, useMemo, useState} from 'react';
import {Box, Link, TextField, Typography, useMediaQuery} from '@mui/material';
import {
  FORUM_CATEGORIES,
  FORUM_THREADS,
  findForumThread,
  type ForumThread,
} from './data/docsThreads.ts';
import strings from '../strings.json';

interface DocsForumViewProps {
  activeSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
}

const SIDEBAR_WIDTH = 256;
const BORDER = '#2A2A2A';
const WELL_BG = '#151515';
const TEXT_PRIMARY = '#F1F1F1';
const TEXT_BODY = '#D4D4D4';
const TEXT_META = '#9E9E9E';
const ACCENT = '#F0323E';
const LINK_COLOR = '#F46A73';

function headingId(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section'
  );
}

/**
 * Minimal inline Markdown renderer supporting:
 *   [label](#docs/slug)  — internal doc link
 *   [label](https://...) — external link (confirmed by App.tsx capture handler)
 *   `inline code`
 *   **bold text**
 */
function renderInline(
  text: string,
  onSelectSlug: (slug: string | null) => void,
  keyPrefix: string,
): React.ReactNode[] {
  const tokenRe = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g;
  const parts = text.split(tokenRe);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const splitAt = part.indexOf('](');
      const label = part.slice(1, splitAt);
      const href = part.slice(splitAt + 2, -1);
      if (href.startsWith('#docs/')) {
        const slug = href.slice(6);
        return (
          <Link
            key={key}
            href={href}
            onClick={(e) => {
              e.preventDefault();
              onSelectSlug(slug || null);
            }}
            sx={{
              color: LINK_COLOR,
              textDecoration: 'underline',
              textDecorationColor: 'rgba(244, 106, 115, 0.45)',
              textUnderlineOffset: '2px',
              '&:hover': {color: '#FF8A91', textDecorationColor: '#FF8A91'},
            }}
          >
            {label}
          </Link>
        );
      }
      if (href.startsWith('#')) {
        return (
          <Link
            key={key}
            href={href}
            sx={{
              color: LINK_COLOR,
              textDecoration: 'underline',
              textDecorationColor: 'rgba(244, 106, 115, 0.45)',
              textUnderlineOffset: '2px',
              '&:hover': {color: '#FF8A91', textDecorationColor: '#FF8A91'},
            }}
          >
            {label}
          </Link>
        );
      }
      if (href.startsWith('https://') || href.startsWith('http://')) {
        return (
          <Link
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              color: LINK_COLOR,
              textDecoration: 'underline',
              textDecorationColor: 'rgba(244, 106, 115, 0.45)',
              textUnderlineOffset: '2px',
              '&:hover': {color: '#FF8A91', textDecorationColor: '#FF8A91'},
            }}
          >
            {label}
          </Link>
        );
      }
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <Box
          key={key}
          component="code"
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.86em',
            px: 0.6,
            py: 0.15,
            bgcolor: WELL_BG,
            border: `1px solid ${BORDER}`,
            borderRadius: '3px',
            color: TEXT_PRIMARY,
            overflowWrap: 'anywhere',
          }}
        >
          {part.slice(1, -1)}
        </Box>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <Box key={key} component="strong" sx={{color: TEXT_PRIMARY, fontWeight: 600}}>
          {part.slice(2, -2)}
        </Box>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({top: Math.max(0, top), behavior: 'smooth'});
}

function CodeBlock({
  label,
  content,
  idKey,
  copiedKey,
  onCopy,
}: {
  label: string;
  content: string;
  idKey: string;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  const copied = copiedKey === idKey;
  return (
    <Box
      sx={{
        my: 2.5,
        bgcolor: WELL_BG,
        border: `1px solid ${BORDER}`,
        borderRadius: '4px',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          px: 1.75,
          py: 0.9,
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Typography
          sx={{
            fontSize: '0.75rem',
            color: TEXT_META,
            fontFamily: '"JetBrains Mono", monospace',
            overflowWrap: 'anywhere',
          }}
        >
          {label}
        </Typography>
        <Box
          component="button"
          type="button"
          onClick={() => onCopy(idKey, content)}
          sx={{
            background: 'none',
            border: `1px solid ${BORDER}`,
            borderRadius: '3px',
            color: copied ? TEXT_PRIMARY : TEXT_META,
            cursor: 'pointer',
            fontSize: '0.72rem',
            px: 1,
            py: 0.25,
            fontFamily: 'inherit',
            flexShrink: 0,
            '&:hover': {color: TEXT_PRIMARY, borderColor: '#4A4A4A'},
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </Box>
      </Box>
      <Box
        component="pre"
        sx={{
          m: 0,
          px: 1.75,
          py: 1.5,
          overflowX: 'auto',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: {xs: '0.78rem', sm: '0.82rem'},
          lineHeight: 1.6,
          color: '#E6E6E6',
        }}
      >
        <code>{content}</code>
      </Box>
    </Box>
  );
}

export default function DocsForumView({activeSlug, onSelectSlug}: DocsForumViewProps) {
  const isDesktop = useMediaQuery('(min-width:960px)', {noSsr: true});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});

  const isFaq = activeSlug === 'faq';
  const normalizedSlug = activeSlug === 'install' ? 'install-apk' : activeSlug;
  const activeThread = useMemo(
    () => (isFaq ? null : findForumThread(normalizedSlug)),
    [normalizedSlug, isFaq],
  );

  const q = search.trim().toLowerCase();

  const groupedCategories = useMemo(() => {
    return FORUM_CATEGORIES.map((cat) => {
      const threads = FORUM_THREADS.filter((t) => {
        if (t.categoryId !== cat.id) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          cat.label.toLowerCase().includes(q) ||
          t.sections.some(
            (s) =>
              s.heading.toLowerCase().includes(q) ||
              s.paragraphs.some((p) => p.toLowerCase().includes(q)),
          )
        );
      });
      return {category: cat, threads};
    }).filter((g) => g.threads.length > 0);
  }, [q]);

  const handleSelect = useCallback(
    (slug: string | null) => {
      setSidebarOpen(false);
      onSelectSlug(slug);
    },
    [onSelectSlug],
  );

  const copySnippet = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const toggleCategory = useCallback((catId: string, currentlyOpen: boolean) => {
    setExpandedCats((prev) => ({...prev, [catId]: !currentlyOpen}));
  }, []);

  const currentIdx = activeThread
    ? FORUM_THREADS.findIndex((t) => t.id === activeThread.id)
    : -1;
  const prevThread = currentIdx > 0 ? FORUM_THREADS[currentIdx - 1] : null;
  const nextThread =
    currentIdx >= 0 && currentIdx < FORUM_THREADS.length - 1
      ? FORUM_THREADS[currentIdx + 1]
      : null;

  const relatedThreads: ForumThread[] = useMemo(() => {
    if (!activeThread) return [];
    const seen = new Set<string>([activeThread.id]);
    const list: ForumThread[] = [];
    for (const rid of activeThread.relatedIds) {
      const found = findForumThread(rid);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        list.push(found);
      }
    }
    if (list.length < 5) {
      for (const t of FORUM_THREADS) {
        if (list.length >= 6) break;
        if (t.categoryId === activeThread.categoryId && !seen.has(t.id)) {
          seen.add(t.id);
          list.push(t);
        }
      }
    }
    return list;
  }, [activeThread]);

  const navContent = (
    <Box>
      <TextField
        fullWidth
        size="small"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter contents..."
        slotProps={{htmlInput: {'aria-label': 'Filter documentation contents'}}}
        sx={{
          mb: 2,
          '& .MuiOutlinedInput-root': {
            fontSize: '0.84rem',
            bgcolor: WELL_BG,
            borderRadius: '4px',
          },
        }}
      />

      <Box component="ul" sx={{listStyle: 'none', m: 0, p: 0, mb: 1.5}}>
        <li>
          <Link
            href="#docs"
            onClick={(e) => {
              e.preventDefault();
              handleSelect(null);
            }}
            underline="none"
            sx={{
              display: 'block',
              py: 0.6,
              pl: 1.25,
              borderLeft: !activeSlug ? `2px solid ${ACCENT}` : '2px solid transparent',
              fontSize: '0.86rem',
              fontWeight: !activeSlug ? 600 : 400,
              color: !activeSlug ? TEXT_PRIMARY : TEXT_BODY,
              '&:hover': {color: TEXT_PRIMARY},
            }}
          >
            Documentation overview
          </Link>
        </li>
        <li>
          <Link
            href="#docs/faq"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('faq');
            }}
            underline="none"
            sx={{
              display: 'block',
              py: 0.6,
              pl: 1.25,
              borderLeft: isFaq ? `2px solid ${ACCENT}` : '2px solid transparent',
              fontSize: '0.86rem',
              fontWeight: isFaq ? 600 : 400,
              color: isFaq ? TEXT_PRIMARY : TEXT_BODY,
              '&:hover': {color: TEXT_PRIMARY},
            }}
          >
            Frequently asked questions
          </Link>
        </li>
      </Box>

      <Box sx={{borderTop: `1px solid ${BORDER}`, pt: 1.5}}>
        {groupedCategories.length === 0 ? (
          <Typography sx={{fontSize: '0.84rem', color: TEXT_META, px: 0.5}}>
            No pages match &ldquo;{search.trim()}&rdquo;.
          </Typography>
        ) : (
          groupedCategories.map(({category, threads}) => {
            const hasActive = Boolean(activeThread && activeThread.categoryId === category.id);
            const defaultOpen =
              Boolean(q) || hasActive || category.id === 'player-start' || category.id === 'dev-architecture';
            const isOpen =
              q.length > 0 ? true : (expandedCats[category.id] ?? defaultOpen);

            return (
              <Box key={category.id} sx={{mb: 1}}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => toggleCategory(category.id, isOpen)}
                  aria-expanded={isOpen}
                  sx={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    px: 0.5,
                    py: 0.65,
                    color: hasActive ? TEXT_PRIMARY : TEXT_META,
                    fontSize: '0.73rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontFamily: 'inherit',
                    '&:hover': {color: TEXT_PRIMARY},
                  }}
                >
                  <span>{category.label}</span>
                  <span style={{fontSize: '0.72rem', opacity: 0.8}}>
                    {isOpen ? '−' : '+'}
                  </span>
                </Box>

                {isOpen && (
                  <Box component="ul" sx={{listStyle: 'none', m: 0, p: 0, mb: 0.75}}>
                    {threads.map((thread) => {
                      const active = activeThread?.id === thread.id;
                      return (
                        <li key={thread.id}>
                          <Link
                            href={`#docs/${thread.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSelect(thread.id);
                            }}
                            underline="none"
                            sx={{
                              display: 'block',
                              py: 0.5,
                              pl: 1.5,
                              pr: 0.5,
                              borderLeft: active
                                ? `2px solid ${ACCENT}`
                                : '2px solid transparent',
                              fontSize: '0.83rem',
                              lineHeight: 1.4,
                              color: active ? TEXT_PRIMARY : '#B5B5B5',
                              fontWeight: active ? 600 : 400,
                              '&:hover': {color: TEXT_PRIMARY},
                            }}
                          >
                            {thread.title}
                          </Link>
                        </li>
                      );
                    })}
                  </Box>
                )}
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {xs: '1fr', md: `${SIDEBAR_WIDTH}px minmax(0, 1fr)`},
        alignItems: 'start',
        minHeight: 'calc(100vh - 64px)',
      }}
    >
      {/* Far-left docked sidebar on desktop */}
      {isDesktop && (
        <Box
          component="aside"
          aria-label="Documentation contents"
          sx={{
            position: 'sticky',
            top: 64,
            height: 'calc(100vh - 64px)',
            overflowY: 'auto',
            borderRight: `1px solid ${BORDER}`,
            px: 2,
            py: 3,
            bgcolor: '#111111',
          }}
        >
          {navContent}
        </Box>
      )}

      {/* Main essay reading column */}
      <Box
        sx={{
          px: {xs: 2, sm: 3.5, md: 5, lg: 7},
          py: {xs: 3, sm: 4.5, md: 5},
          minWidth: 0,
        }}
      >
        {/* Mobile collapsible contents drawer */}
        {!isDesktop && (
          <Box sx={{mb: 3}}>
            <Box
              component="button"
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-expanded={sidebarOpen}
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 1.75,
                py: 1.25,
                bgcolor: WELL_BG,
                border: `1px solid ${BORDER}`,
                borderRadius: '4px',
                color: TEXT_PRIMARY,
                fontSize: '0.88rem',
                fontWeight: 500,
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              <span>
                Contents ({FORUM_THREADS.length + 1} pages)
              </span>
              <span style={{color: TEXT_META, fontSize: '0.82rem'}}>
                {sidebarOpen ? 'Hide' : 'Show'}
              </span>
            </Box>
            {sidebarOpen && (
              <Box
                sx={{
                  mt: 1,
                  p: 2,
                  border: `1px solid ${BORDER}`,
                  borderRadius: '4px',
                  bgcolor: '#131313',
                  maxHeight: '65vh',
                  overflowY: 'auto',
                }}
              >
                {navContent}
              </Box>
            )}
          </Box>
        )}

        <Box sx={{maxWidth: '72ch'}}>
          {/* ---------- OVERVIEW / DIRECTORY ---------- */}
          {!activeThread && !isFaq && (
            <Box component="article">
              <Typography
                component="h1"
                sx={{
                  fontSize: {xs: '1.7rem', sm: '2.15rem'},
                  fontWeight: 500,
                  color: TEXT_PRIMARY,
                  lineHeight: 1.22,
                  pb: 1.25,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                Documentation
              </Typography>

              <Typography sx={{mt: 2.5, fontSize: {xs: '0.96rem', sm: '1.02rem'}, lineHeight: 1.8, color: TEXT_BODY}}>
                {renderInline(
                  'This is the complete reference manual for **RTLauncher**, an unofficial native Rust client for Minecraft: Java Edition 26.3 on Android (`live.starexx`). All player handbooks and contributor reference articles live side by side in the left sidebar without separate mode switches or popups.',
                  handleSelect,
                  'intro-1',
                )}
              </Typography>

              <Typography sx={{mt: 2, fontSize: {xs: '0.95rem', sm: '1rem'}, lineHeight: 1.8, color: TEXT_BODY}}>
                {renderInline(
                  'If you are installing the launcher for the first time, begin with [Welcome to RTLauncher](#docs/overview), then read [Choosing and Installing the APK](#docs/install-apk) and [First-Time Asset Preparation](#docs/first-time-preparation). Devices with **2 GB RAM** should review [Performance Guide for 2 GB RAM Phones](#docs/low-ram-tuning) before enabling higher render distances or shaders. For quick answers to common questions, open [Frequently asked questions](#docs/faq).',
                  handleSelect,
                  'intro-2',
                )}
              </Typography>

              <Typography sx={{mt: 2, fontSize: {xs: '0.95rem', sm: '1rem'}, lineHeight: 1.8, color: TEXT_BODY}}>
                {renderInline(
                  'Contributors working on the Android host, Vulkan renderer, packaging scripts, or modding crates can jump straight to [Rust workspace layout and crate boundaries](#docs/workspace-layout-overview), [Setting up the Android build toolchain](#docs/build-prerequisites), or [Using packaging/android/build_apk.py](#docs/build-apk-py-flags).',
                  handleSelect,
                  'intro-3',
                )}
              </Typography>

              {/* Simple Wikipedia-style Contents Index */}
              <Box
                sx={{
                  mt: 3.5,
                  mb: 4,
                  p: {xs: 2, sm: 2.25},
                  bgcolor: WELL_BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: '4px',
                }}
              >
                <Typography sx={{fontSize: '0.86rem', fontWeight: 600, color: TEXT_PRIMARY, mb: 1}}>
                  Sections
                </Typography>
                <Box
                  component="ol"
                  sx={{
                    m: 0,
                    pl: 2.5,
                    display: 'grid',
                    gridTemplateColumns: {xs: '1fr', sm: '1fr 1fr'},
                    columnGap: 3,
                    rowGap: 0.4,
                    color: TEXT_META,
                    fontSize: '0.88rem',
                  }}
                >
                  {FORUM_CATEGORIES.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`#${cat.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(`cat-${cat.id}`);
                        }}
                        underline="hover"
                        sx={{color: LINK_COLOR}}
                      >
                        {cat.label}
                      </Link>{' '}
                      <Box component="span" sx={{color: TEXT_META, fontSize: '0.8rem'}}>
                        ({cat.count})
                      </Box>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="#docs/faq"
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelect('faq');
                      }}
                      underline="hover"
                      sx={{color: LINK_COLOR}}
                    >
                      Frequently asked questions
                    </Link>
                  </li>
                </Box>
              </Box>

              {FORUM_CATEGORIES.map((cat) => {
                const items = FORUM_THREADS.filter((t) => t.categoryId === cat.id);
                return (
                  <Box key={cat.id} id={`cat-${cat.id}`} component="section" sx={{mt: 4, scrollMarginTop: 80}}>
                    <Typography
                      component="h2"
                      sx={{
                        fontSize: {xs: '1.22rem', sm: '1.38rem'},
                        fontWeight: 500,
                        color: TEXT_PRIMARY,
                        pb: 0.75,
                        borderBottom: `1px solid ${BORDER}`,
                      }}
                    >
                      {cat.label}
                    </Typography>
                    <Typography sx={{mt: 1.25, mb: 1.25, fontSize: '0.92rem', color: TEXT_META, lineHeight: 1.65}}>
                      {cat.description}
                    </Typography>
                    <Box
                      component="ul"
                      sx={{
                        m: 0,
                        pl: 2.5,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.6,
                      }}
                    >
                      {items.map((thread) => (
                        <li key={thread.id} style={{color: TEXT_META}}>
                          <Link
                            href={`#docs/${thread.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSelect(thread.id);
                            }}
                            sx={{
                              color: LINK_COLOR,
                              fontSize: '0.94rem',
                              textDecoration: 'none',
                              '&:hover': {textDecoration: 'underline', color: '#FF8A91'},
                            }}
                          >
                            {thread.title}
                          </Link>
                          {' — '}
                          <Box component="span" sx={{fontSize: '0.88rem', color: TEXT_META}}>
                            {thread.summary}
                          </Box>
                        </li>
                      ))}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}

          {/* ---------- FAQ PAGE ---------- */}
          {isFaq && (
            <Box component="article">
              <Typography sx={{fontSize: '0.84rem', color: TEXT_META, mb: 1.5}}>
                <Link
                  href="#docs"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(null);
                  }}
                  sx={{color: LINK_COLOR, textDecoration: 'none', '&:hover': {textDecoration: 'underline'}}}
                >
                  Documentation
                </Link>
                {' / Frequently asked questions'}
              </Typography>

              <Typography
                component="h1"
                sx={{
                  fontSize: {xs: '1.65rem', sm: '2.1rem'},
                  fontWeight: 500,
                  color: TEXT_PRIMARY,
                  lineHeight: 1.24,
                  pb: 1.25,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                {strings.help.headline}
              </Typography>

              <Typography sx={{mt: 2, fontSize: {xs: '0.95rem', sm: '1rem'}, lineHeight: 1.8, color: TEXT_BODY}}>
                {strings.help.subtitle}
              </Typography>

              <Box
                sx={{
                  mt: 3,
                  mb: 4,
                  p: {xs: 2, sm: 2.25},
                  bgcolor: WELL_BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: '4px',
                }}
              >
                <Typography sx={{fontSize: '0.86rem', fontWeight: 600, color: TEXT_PRIMARY, mb: 1}}>
                  Questions
                </Typography>
                <Box component="ol" sx={{m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.35}}>
                  {strings.help.items.map((item, idx) => (
                    <li key={item.question} style={{color: TEXT_META, fontSize: '0.87rem'}}>
                      <Link
                        href={`#faq-${idx + 1}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(`faq-${idx + 1}`);
                        }}
                        underline="hover"
                        sx={{color: LINK_COLOR}}
                      >
                        {item.question}
                      </Link>
                    </li>
                  ))}
                </Box>
              </Box>

              {strings.help.items.map((item, idx) => (
                <Box
                  key={item.question}
                  id={`faq-${idx + 1}`}
                  component="section"
                  sx={{
                    py: 2.25,
                    borderBottom: `1px solid ${BORDER}`,
                    scrollMarginTop: 80,
                  }}
                >
                  <Typography
                    component="h2"
                    sx={{
                      fontSize: {xs: '1.04rem', sm: '1.12rem'},
                      fontWeight: 500,
                      color: TEXT_PRIMARY,
                      lineHeight: 1.4,
                      mb: 1,
                    }}
                  >
                    {item.question}
                  </Typography>
                  <Typography sx={{fontSize: {xs: '0.94rem', sm: '0.98rem'}, lineHeight: 1.8, color: TEXT_BODY}}>
                    {renderInline(item.answer, handleSelect, `faq-${idx}`)}
                  </Typography>
                </Box>
              ))}

              <Typography sx={{mt: 3.5, fontSize: '0.93rem', lineHeight: 1.7, color: TEXT_META}}>
                Still stuck? See{' '}
                <Link
                  href="#docs/updates-and-troubleshooting"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect('updates-and-troubleshooting');
                  }}
                  sx={{color: LINK_COLOR}}
                >
                  In-App Updates, Patch Notes & Troubleshooting
                </Link>{' '}
                or{' '}
                <Link
                  href={strings.links.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{color: LINK_COLOR}}
                >
                  {strings.help.cta}
                </Link>
                .
              </Typography>
            </Box>
          )}

          {/* ---------- ARTICLE / ESSAY PAGE ---------- */}
          {activeThread && (
            <Box component="article">
              <Typography sx={{fontSize: '0.84rem', color: TEXT_META, mb: 1.5}}>
                <Link
                  href="#docs"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(null);
                  }}
                  sx={{color: LINK_COLOR, textDecoration: 'none', '&:hover': {textDecoration: 'underline'}}}
                >
                  Documentation
                </Link>
                {' / '}
                <span>{activeThread.categoryLabel}</span>
              </Typography>

              <Typography
                component="h1"
                sx={{
                  fontSize: {xs: '1.65rem', sm: '2.1rem'},
                  fontWeight: 500,
                  color: TEXT_PRIMARY,
                  lineHeight: 1.24,
                  pb: 1.25,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                {activeThread.title}
              </Typography>

              <Typography
                sx={{
                  mt: 2,
                  fontSize: {xs: '0.96rem', sm: '1.03rem'},
                  lineHeight: 1.8,
                  color: '#E0E0E0',
                }}
              >
                {renderInline(activeThread.summary, handleSelect, 'summary')}
              </Typography>

              {/* Inline Table of Contents */}
              {activeThread.sections.length > 1 && (
                <Box
                  component="nav"
                  aria-label="On this page"
                  sx={{
                    mt: 3,
                    mb: 3.5,
                    p: {xs: 1.75, sm: 2},
                    bgcolor: WELL_BG,
                    border: `1px solid ${BORDER}`,
                    borderRadius: '4px',
                    display: {xs: 'block', sm: 'inline-block'},
                    minWidth: {sm: 260},
                  }}
                >
                  <Typography sx={{fontSize: '0.84rem', fontWeight: 600, color: TEXT_PRIMARY, mb: 0.75}}>
                    Contents
                  </Typography>
                  <Box component="ol" sx={{m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.35}}>
                    {activeThread.sections.map((section) => {
                      const secId = headingId(section.heading);
                      return (
                        <li key={secId} style={{color: TEXT_META, fontSize: '0.88rem'}}>
                          <Link
                            href={`#${secId}`}
                            onClick={(e) => {
                              e.preventDefault();
                              scrollToSection(secId);
                            }}
                            underline="hover"
                            sx={{color: LINK_COLOR}}
                          >
                            {section.heading}
                          </Link>
                        </li>
                      );
                    })}
                    {relatedThreads.length > 0 && (
                      <li style={{color: TEXT_META, fontSize: '0.88rem'}}>
                        <Link
                          href="#see-also"
                          onClick={(e) => {
                            e.preventDefault();
                            scrollToSection('see-also');
                          }}
                          underline="hover"
                          sx={{color: LINK_COLOR}}
                        >
                          See also
                        </Link>
                      </li>
                    )}
                  </Box>
                </Box>
              )}

              {/* Article sections */}
              {activeThread.sections.map((section, sIdx) => {
                const secId = headingId(section.heading);
                return (
                  <Box key={secId} component="section" id={secId} sx={{mt: 3.75, scrollMarginTop: 80}}>
                    <Typography
                      component="h2"
                      sx={{
                        fontSize: {xs: '1.22rem', sm: '1.38rem'},
                        fontWeight: 500,
                        color: TEXT_PRIMARY,
                        lineHeight: 1.32,
                        pb: 0.65,
                        borderBottom: `1px solid ${BORDER}`,
                        mb: 1.75,
                      }}
                    >
                      {section.heading}
                    </Typography>

                    {section.paragraphs.map((para, pIdx) => (
                      <Typography
                        key={pIdx}
                        sx={{
                          mb: 1.75,
                          fontSize: {xs: '0.95rem', sm: '0.99rem'},
                          lineHeight: 1.82,
                          color: TEXT_BODY,
                        }}
                      >
                        {renderInline(para, handleSelect, `s${sIdx}-p${pIdx}`)}
                      </Typography>
                    ))}

                    {section.steps && section.steps.length > 0 && (
                      <Box
                        component="ol"
                        sx={{
                          my: 2,
                          pl: 2.75,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.9,
                          color: TEXT_BODY,
                          fontSize: {xs: '0.94rem', sm: '0.98rem'},
                          lineHeight: 1.72,
                        }}
                      >
                        {section.steps.map((step, stIdx) => (
                          <li key={stIdx}>
                            {renderInline(step, handleSelect, `s${sIdx}-st${stIdx}`)}
                          </li>
                        ))}
                      </Box>
                    )}

                    {section.table && (
                      <Box
                        sx={{
                          my: 2.5,
                          overflowX: 'auto',
                          border: `1px solid ${BORDER}`,
                          borderRadius: '4px',
                        }}
                      >
                        <Box
                          component="table"
                          sx={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: {xs: '0.84rem', sm: '0.89rem'},
                            textAlign: 'left',
                          }}
                        >
                          <thead>
                            <Box component="tr" sx={{bgcolor: WELL_BG}}>
                              {section.table.headers.map((h) => (
                                <Box
                                  component="th"
                                  key={h}
                                  sx={{
                                    px: 1.5,
                                    py: 1.1,
                                    fontWeight: 600,
                                    color: TEXT_PRIMARY,
                                    borderBottom: `1px solid ${BORDER}`,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {h}
                                </Box>
                              ))}
                            </Box>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row, rIdx) => (
                              <Box
                                component="tr"
                                key={rIdx}
                                sx={{
                                  '&:not(:last-of-type) td': {
                                    borderBottom: `1px solid ${BORDER}`,
                                  },
                                }}
                              >
                                {row.map((cell, cIdx) => (
                                  <Box
                                    component="td"
                                    key={cIdx}
                                    sx={{
                                      px: 1.5,
                                      py: 1.1,
                                      color: cIdx === 0 ? TEXT_PRIMARY : TEXT_BODY,
                                      verticalAlign: 'top',
                                      lineHeight: 1.55,
                                    }}
                                  >
                                    {renderInline(cell, handleSelect, `s${sIdx}-r${rIdx}-c${cIdx}`)}
                                  </Box>
                                ))}
                              </Box>
                            ))}
                          </tbody>
                        </Box>
                      </Box>
                    )}

                    {section.code && (
                      <CodeBlock
                        label={section.code.label}
                        content={section.code.content}
                        idKey={`${activeThread.id}-${sIdx}`}
                        copiedKey={copiedKey}
                        onCopy={copySnippet}
                      />
                    )}
                  </Box>
                );
              })}

              {/* See also */}
              {relatedThreads.length > 0 && (
                <Box component="section" id="see-also" sx={{mt: 4.5, scrollMarginTop: 80}}>
                  <Typography
                    component="h2"
                    sx={{
                      fontSize: {xs: '1.15rem', sm: '1.28rem'},
                      fontWeight: 500,
                      color: TEXT_PRIMARY,
                      pb: 0.65,
                      borderBottom: `1px solid ${BORDER}`,
                      mb: 1.5,
                    }}
                  >
                    See also
                  </Typography>
                  <Box component="ul" sx={{m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.55}}>
                    {relatedThreads.map((rel) => (
                      <li key={rel.id} style={{color: TEXT_META}}>
                        <Link
                          href={`#docs/${rel.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleSelect(rel.id);
                          }}
                          sx={{color: LINK_COLOR, fontSize: '0.93rem'}}
                        >
                          {rel.title}
                        </Link>
                        {' — '}
                        <Box component="span" sx={{fontSize: '0.88rem', color: TEXT_META}}>
                          {rel.summary}
                        </Box>
                      </li>
                    ))}
                  </Box>
                </Box>
              )}

              {/* Plain text Previous / Next footer links */}
              <Box
                sx={{
                  mt: 5,
                  pt: 2.5,
                  borderTop: `1px solid ${BORDER}`,
                  display: 'flex',
                  flexDirection: {xs: 'column', sm: 'row'},
                  justifyContent: 'space-between',
                  gap: 1.5,
                  fontSize: '0.9rem',
                }}
              >
                <Box>
                  {prevThread && (
                    <Link
                      href={`#docs/${prevThread.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelect(prevThread.id);
                      }}
                      sx={{color: LINK_COLOR, textDecoration: 'none', '&:hover': {textDecoration: 'underline'}}}
                    >
                      &larr; {prevThread.title}
                    </Link>
                  )}
                </Box>
                <Box sx={{textAlign: {xs: 'left', sm: 'right'}}}>
                  {nextThread && (
                    <Link
                      href={`#docs/${nextThread.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelect(nextThread.id);
                      }}
                      sx={{color: LINK_COLOR, textDecoration: 'none', '&:hover': {textDecoration: 'underline'}}}
                    >
                      {nextThread.title} &rarr;
                    </Link>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

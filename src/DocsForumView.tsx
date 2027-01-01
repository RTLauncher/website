import React, {useCallback, useMemo, useState} from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import ChecklistIcon from '@mui/icons-material/Checklist';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpIcon from '@mui/icons-material/Help';
import PushPinIcon from '@mui/icons-material/PushPin';
import SearchIcon from '@mui/icons-material/Search';
import {
  FORUM_CATEGORIES,
  FORUM_THREADS,
  findForumThread,
  type ForumAudience,
} from './data/docsThreads.ts';
import strings from '../strings.json';

interface DocsForumViewProps {
  activeSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
}

const SURFACE_BG = '#161616';
const SURFACE_ELEV = '#1D1D1D';
const BORDER = '#2F2F2F';
const TEXT_PRIMARY = '#F5F5F5';
const TEXT_BODY = '#D0D0D0';
const TEXT_META = '#B3B3B3';
const ACCENT = '#F0323E';
const FOCUS_RING = {
  '&:focus-visible': {
    outline: `2px solid ${ACCENT}`,
    outlineOffset: '2px',
  },
} as const;

const PAGE_SIZE = 18;

export default function DocsForumView({activeSlug, onSelectSlug}: DocsForumViewProps) {
  const isWide = useMediaQuery('(min-width:960px)');
  const [audience, setAudience] = useState<'all' | ForumAudience>('all');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isChecklist = activeSlug === 'install';
  const isFaq = activeSlug === 'faq';
  const activeThread = useMemo(
    () => (isChecklist || isFaq ? null : findForumThread(activeSlug)),
    [activeSlug, isChecklist, isFaq],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = FORUM_THREADS.filter((t) => {
      if (audience !== 'all' && t.audience !== audience) return false;
      if (categoryId !== 'all' && t.categoryId !== categoryId) return false;
      if (!q) return true;
      const hay = [
        t.title,
        t.summary,
        t.categoryLabel,
        ...t.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.steps ?? [])]),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    if (categoryId === 'all' && !q) {
      return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    }
    return list;
  }, [audience, categoryId, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const copySnippet = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const installSteps = strings.install.steps;
  const doneCount = installSteps.filter((s) => checkedSteps[s.id]).length;
  const progress = installSteps.length > 0 ? Math.round((doneCount / installSteps.length) * 100) : 0;

  const playerCats = FORUM_CATEGORIES.filter((c) => c.audience === 'player');
  const devCats = FORUM_CATEGORIES.filter((c) => c.audience === 'developer');

  const categoryRail = (
    <Box component="nav" aria-label="Documentation categories">
      <Paper
        elevation={0}
        sx={{
          bgcolor: SURFACE_BG,
          border: `1px solid ${BORDER}`,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <List disablePadding>
          <ListItemButton
            selected={!activeSlug && categoryId === 'all' && audience === 'all'}
            aria-current={!activeSlug && categoryId === 'all' ? 'page' : undefined}
            onClick={() => {
              setAudience('all');
              setCategoryId('all');
              setPage(1);
              onSelectSlug(null);
            }}
            sx={{minHeight: 46, px: 2, ...FOCUS_RING}}
          >
            <ListItemText
              primary={`All Topics (${FORUM_THREADS.length})`}
              slotProps={{primary: {sx: {fontSize: '0.92rem', fontWeight: 600, color: TEXT_PRIMARY}}}}
            />
          </ListItemButton>
          <ListItemButton
            selected={isChecklist}
            aria-current={isChecklist ? 'page' : undefined}
            onClick={() => onSelectSlug('install')}
            sx={{minHeight: 44, px: 2, ...FOCUS_RING}}
          >
            <ChecklistIcon sx={{fontSize: 18, mr: 1.25, color: ACCENT}} />
            <ListItemText
              primary="Install Checklist"
              slotProps={{primary: {sx: {fontSize: '0.9rem', color: TEXT_BODY}}}}
            />
          </ListItemButton>
          <ListItemButton
            selected={isFaq}
            aria-current={isFaq ? 'page' : undefined}
            onClick={() => onSelectSlug('faq')}
            sx={{minHeight: 44, px: 2, ...FOCUS_RING}}
          >
            <HelpIcon sx={{fontSize: 18, mr: 1.25, color: ACCENT}} />
            <ListItemText
              primary={`Quick FAQ (${strings.help.items.length})`}
              slotProps={{primary: {sx: {fontSize: '0.9rem', color: TEXT_BODY}}}}
            />
          </ListItemButton>
        </List>

        <Divider sx={{borderColor: BORDER}} />
        <Typography
          component="h2"
          variant="caption"
          sx={{
            px: 2,
            pt: 1.75,
            pb: 0.75,
            display: 'block',
            color: TEXT_META,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontSize: '0.75rem',
          }}
        >
          Player Handbook
        </Typography>
        <List disablePadding dense>
          {playerCats.map((cat) => {
            const active = !activeSlug && categoryId === cat.id;
            return (
              <ListItemButton
                key={cat.id}
                selected={active}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setAudience('all');
                  setCategoryId(cat.id);
                  setPage(1);
                  onSelectSlug(null);
                }}
                sx={{
                  minHeight: 44,
                  px: 2,
                  borderLeft: active ? `3px solid ${ACCENT}` : '3px solid transparent',
                  ...FOCUS_RING,
                }}
              >
                <ListItemText
                  primary={cat.label}
                  slotProps={{primary: {sx: {fontSize: '0.88rem', color: active ? TEXT_PRIMARY : TEXT_BODY}}}}
                />
                <Typography variant="caption" sx={{color: TEXT_META, fontSize: '0.8rem', fontWeight: 600}}>
                  {cat.count}
                </Typography>
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{borderColor: BORDER}} />
        <Typography
          component="h2"
          variant="caption"
          sx={{
            px: 2,
            pt: 1.75,
            pb: 0.75,
            display: 'block',
            color: TEXT_META,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontSize: '0.75rem',
          }}
        >
          Developer Reference
        </Typography>
        <List disablePadding dense>
          {devCats.map((cat) => {
            const active = !activeSlug && categoryId === cat.id;
            return (
              <ListItemButton
                key={cat.id}
                selected={active}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setAudience('all');
                  setCategoryId(cat.id);
                  setPage(1);
                  onSelectSlug(null);
                }}
                sx={{
                  minHeight: 44,
                  px: 2,
                  borderLeft: active ? `3px solid ${ACCENT}` : '3px solid transparent',
                  ...FOCUS_RING,
                }}
              >
                <ListItemText
                  primary={cat.label}
                  slotProps={{primary: {sx: {fontSize: '0.88rem', color: active ? TEXT_PRIMARY : TEXT_BODY}}}}
                />
                <Typography variant="caption" sx={{color: TEXT_META, fontSize: '0.8rem', fontWeight: 600}}>
                  {cat.count}
                </Typography>
              </ListItemButton>
            );
          })}
        </List>
      </Paper>
    </Box>
  );

  // ==================== THREAD / CHECKLIST / FAQ DETAIL ====================
  if (activeThread || isChecklist || isFaq) {
    const prevThread = activeThread && activeThread.index > 1 ? FORUM_THREADS[activeThread.index - 2] : null;
    const nextThread =
      activeThread && activeThread.index < FORUM_THREADS.length
        ? FORUM_THREADS[activeThread.index]
        : null;
    const related = activeThread
      ? activeThread.relatedIds
          .map((id) => findForumThread(id))
          .filter((t): t is NonNullable<typeof t> => Boolean(t))
      : [];

    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {xs: '1fr', md: '270px 1fr'},
          gap: 3,
          alignItems: 'start',
        }}
      >
        {isWide && <Box sx={{position: 'sticky', top: 84}}>{categoryRail}</Box>}

        <Stack spacing={2.5} sx={{minWidth: 0}}>
          {/* Accessible Breadcrumb */}
          <Box component="nav" aria-label="Breadcrumb">
            <Stack direction="row" spacing={1} sx={{alignItems: 'center', flexWrap: 'wrap'}}>
              <Button
                size="medium"
                startIcon={<ArrowBackIcon />}
                onClick={() => onSelectSlug(null)}
                sx={{minHeight: 44, color: TEXT_PRIMARY, px: 1.5, ...FOCUS_RING}}
              >
                All Topics
              </Button>
              {activeThread && (
                <>
                  <Typography sx={{color: TEXT_META}} aria-hidden="true">
                    /
                  </Typography>
                  <Button
                    size="medium"
                    onClick={() => {
                      setCategoryId(activeThread.categoryId);
                      setAudience('all');
                      setPage(1);
                      onSelectSlug(null);
                    }}
                    sx={{minHeight: 44, color: TEXT_META, ...FOCUS_RING}}
                  >
                    {activeThread.categoryLabel}
                  </Button>
                </>
              )}
            </Stack>
          </Box>

          {/* Checklist Thread */}
          {isChecklist && (
            <Paper
              component="article"
              elevation={0}
              sx={{p: {xs: 2.5, sm: 4}, borderRadius: 2, bgcolor: SURFACE_BG, border: `1px solid ${BORDER}`}}
            >
              <Stack spacing={3}>
                <Box>
                  <Chip
                    label="Player Setup"
                    sx={{mb: 1.5, bgcolor: '#223B29', color: '#B7F5C4', fontWeight: 600, fontSize: '0.8rem'}}
                  />
                  <Typography variant="h4" component="h1" sx={{fontWeight: 700, color: TEXT_PRIMARY}}>
                    {strings.install.headline}
                  </Typography>
                  <Typography variant="body1" sx={{mt: 1, color: TEXT_BODY, fontSize: '1rem', lineHeight: 1.7}}>
                    {strings.install.subtitle}
                  </Typography>
                </Box>
                <Box>
                  <Stack direction="row" sx={{justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                    <Typography variant="body2" sx={{color: TEXT_META, fontSize: '0.9rem'}} aria-live="polite">
                      {doneCount} {strings.install.progressMiddle} {installSteps.length} {strings.install.progressSuffix}
                    </Typography>
                    <Button sx={{minHeight: 44, color: TEXT_PRIMARY, ...FOCUS_RING}} onClick={() => setCheckedSteps({})}>
                      {strings.install.resetButton}
                    </Button>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={progress}
                    aria-label="Installation progress"
                    sx={{height: 8, borderRadius: 1}}
                  />
                </Box>
                <Stack spacing={2}>
                  {installSteps.map((step, idx) => (
                    <Box
                      key={step.id}
                      sx={{p: 2.25, borderRadius: 2, bgcolor: SURFACE_ELEV, border: `1px solid ${BORDER}`}}
                    >
                      <FormControlLabel
                        sx={{alignItems: 'flex-start', m: 0}}
                        control={
                          <Checkbox
                            checked={Boolean(checkedSteps[step.id])}
                            onChange={(e) =>
                              setCheckedSteps((prev) => ({...prev, [step.id]: e.target.checked}))
                            }
                            sx={{p: 1, mt: -0.5, mr: 0.5, ...FOCUS_RING}}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="subtitle1" sx={{fontWeight: 600, color: TEXT_PRIMARY}}>
                              {idx + 1}. {step.title}
                            </Typography>
                            <Typography variant="body2" sx={{mt: 0.5, color: TEXT_BODY, fontSize: '0.95rem', lineHeight: 1.65}}>
                              {step.detail}
                            </Typography>
                          </Box>
                        }
                      />
                    </Box>
                  ))}
                </Stack>
              </Stack>
            </Paper>
          )}

          {/* Quick FAQ Thread */}
          {isFaq && (
            <Paper
              component="article"
              elevation={0}
              sx={{p: {xs: 2.5, sm: 4}, borderRadius: 2, bgcolor: SURFACE_BG, border: `1px solid ${BORDER}`}}
            >
              <Stack spacing={2.5}>
                <Box>
                  <Chip
                    label="Quick Answers"
                    sx={{mb: 1.5, bgcolor: '#223B29', color: '#B7F5C4', fontWeight: 600, fontSize: '0.8rem'}}
                  />
                  <Typography variant="h4" component="h1" sx={{fontWeight: 700, color: TEXT_PRIMARY}}>
                    Frequently Asked Questions
                  </Typography>
                  <Typography variant="body1" sx={{mt: 1, color: TEXT_BODY, fontSize: '1rem', lineHeight: 1.7}}>
                    Short direct answers to common questions. Use the search box in All Topics for full step-by-step
                    threads and developer documentation.
                  </Typography>
                </Box>
                <Box>
                  {strings.help.items.map((item) => (
                    <Accordion
                      key={item.question}
                      disableGutters
                      sx={{
                        bgcolor: SURFACE_ELEV,
                        border: `1px solid ${BORDER}`,
                        borderRadius: '8px !important',
                        mb: 1.25,
                        '&:before': {display: 'none'},
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon sx={{color: TEXT_PRIMARY}} />}
                        sx={{minHeight: 52, px: 2.25, ...FOCUS_RING}}
                      >
                        <Typography variant="subtitle1" sx={{fontWeight: 600, color: TEXT_PRIMARY, fontSize: '0.98rem'}}>
                          {item.question}
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{px: 2.25, pb: 2.25, pt: 0}}>
                        <Typography variant="body1" sx={{color: TEXT_BODY, fontSize: '0.96rem', lineHeight: 1.75}}>
                          {item.answer}
                        </Typography>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              </Stack>
            </Paper>
          )}

          {/* Full Forum Discussion Thread */}
          {activeThread && (
            <>
              <Paper
                component="article"
                elevation={0}
                sx={{
                  borderRadius: 2,
                  bgcolor: SURFACE_BG,
                  border: `1px solid ${BORDER}`,
                  overflow: 'hidden',
                }}
              >
                {/* Original Post Header */}
                <Box sx={{p: {xs: 2.5, sm: 3.5}, bgcolor: '#1B1B1B', borderBottom: `1px solid ${BORDER}`}}>
                  <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', mb: 1.5, alignItems: 'center'}}>
                    <Chip
                      label={activeThread.audience === 'player' ? 'Player Guide' : 'Developer Reference'}
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.78rem',
                        bgcolor: activeThread.audience === 'player' ? '#223B29' : '#232C47',
                        color: activeThread.audience === 'player' ? '#B7F5C4' : '#C8D8FF',
                      }}
                    />
                    <Chip
                      label={activeThread.categoryLabel}
                      sx={{bgcolor: '#2A2A2A', color: TEXT_PRIMARY, fontSize: '0.78rem'}}
                    />
                    <Typography variant="body2" sx={{color: TEXT_META, fontSize: '0.85rem'}}>
                      Topic #{activeThread.index} · {activeThread.sections.length}{' '}
                      {activeThread.sections.length === 1 ? 'post' : 'posts'} · {activeThread.readMinutes} min read
                    </Typography>
                  </Stack>
                  <Typography
                    variant="h4"
                    component="h1"
                    sx={{fontWeight: 700, color: TEXT_PRIMARY, lineHeight: 1.25, fontSize: {xs: '1.5rem', sm: '2rem'}}}
                  >
                    {activeThread.title}
                  </Typography>
                  <Typography variant="body1" sx={{mt: 1.5, color: TEXT_BODY, fontSize: '1.02rem', lineHeight: 1.72}}>
                    {activeThread.summary}
                  </Typography>
                </Box>

                {/* Thread Posts */}
                <Stack divider={<Divider sx={{borderColor: BORDER}} />}>
                  {activeThread.sections.map((section, idx) => {
                    const codeKey = `${activeThread.id}-${idx}`;
                    return (
                      <Box key={section.heading} component="section" sx={{p: {xs: 2.5, sm: 3.5}}}>
                        <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1.5}}>
                          <Box
                            aria-hidden="true"
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              bgcolor: '#262626',
                              color: TEXT_PRIMARY,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {idx + 1}
                          </Box>
                          <Typography variant="h6" component="h2" sx={{fontWeight: 600, color: TEXT_PRIMARY}}>
                            {section.heading}
                          </Typography>
                        </Stack>

                        <Stack spacing={1.75} sx={{pl: {xs: 0, sm: 6}}}>
                          {section.paragraphs.map((p, i) => (
                            <Typography
                              key={i}
                              variant="body1"
                              sx={{color: TEXT_BODY, fontSize: '0.98rem', lineHeight: 1.78}}
                            >
                              {p}
                            </Typography>
                          ))}

                          {section.steps && (
                            <Box component="ol" sx={{m: 0, pl: 3, color: TEXT_BODY}}>
                              {section.steps.map((step, i) => (
                                <Typography
                                  key={i}
                                  component="li"
                                  variant="body1"
                                  sx={{mb: 1.25, fontSize: '0.96rem', lineHeight: 1.72}}
                                >
                                  {step}
                                </Typography>
                              ))}
                            </Box>
                          )}

                          {section.table && (
                            <TableContainer
                              sx={{
                                border: `1px solid ${BORDER}`,
                                borderRadius: 1.5,
                                bgcolor: '#121212',
                              }}
                            >
                              <Table size="medium">
                                <TableHead sx={{bgcolor: '#202020'}}>
                                  <TableRow>
                                    {section.table.headers.map((h) => (
                                      <TableCell
                                        key={h}
                                        scope="col"
                                        sx={{fontWeight: 700, color: TEXT_PRIMARY, fontSize: '0.88rem'}}
                                      >
                                        {h}
                                      </TableCell>
                                    ))}
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {section.table.rows.map((row, rIdx) => (
                                    <TableRow key={rIdx}>
                                      {row.map((cell, cIdx) => (
                                        <TableCell
                                          key={cIdx}
                                          sx={{
                                            color: cIdx === 0 ? TEXT_PRIMARY : TEXT_BODY,
                                            fontWeight: cIdx === 0 ? 500 : 400,
                                            fontSize: '0.9rem',
                                            borderColor: '#252525',
                                          }}
                                        >
                                          {cell}
                                        </TableCell>
                                      ))}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          )}

                          {section.code && (
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  display: 'block',
                                  mb: 0.75,
                                  color: TEXT_META,
                                  fontFamily: '"JetBrains Mono", monospace',
                                  fontSize: '0.82rem',
                                }}
                              >
                                {section.code.label}
                              </Typography>
                              <Box
                                sx={{
                                  p: 2,
                                  pr: 7,
                                  borderRadius: 1.5,
                                  bgcolor: '#0C0C0C',
                                  border: `1px solid ${BORDER}`,
                                  position: 'relative',
                                }}
                              >
                                <Box
                                  component="pre"
                                  sx={{
                                    m: 0,
                                    overflowX: 'auto',
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: '0.85rem',
                                    lineHeight: 1.65,
                                    color: '#F1F1F1',
                                  }}
                                >
                                  {section.code.content}
                                </Box>
                                <Tooltip title={copiedKey === codeKey ? 'Copied' : 'Copy code'}>
                                  <IconButton
                                    aria-label={`Copy ${section.code.label}`}
                                    onClick={() => void copySnippet(codeKey, section.code!.content)}
                                    sx={{
                                      position: 'absolute',
                                      top: 6,
                                      right: 6,
                                      width: 44,
                                      height: 44,
                                      color: TEXT_PRIMARY,
                                      ...FOCUS_RING,
                                    }}
                                  >
                                    {copiedKey === codeKey ? (
                                      <CheckIcon sx={{fontSize: 18, color: '#9BF0AA'}} />
                                    ) : (
                                      <ContentCopyIcon sx={{fontSize: 18}} />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              </Paper>

              {related.length > 0 && (
                <Paper
                  elevation={0}
                  sx={{borderRadius: 2, bgcolor: SURFACE_BG, border: `1px solid ${BORDER}`, overflow: 'hidden'}}
                >
                  <Typography
                    variant="subtitle2"
                    component="h2"
                    sx={{px: 2.5, py: 1.5, bgcolor: '#1B1B1B', fontWeight: 700, color: TEXT_PRIMARY}}
                  >
                    Related Topics
                  </Typography>
                  <Divider sx={{borderColor: BORDER}} />
                  <List disablePadding>
                    {related.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <Divider sx={{borderColor: '#242424'}} />}
                        <ListItemButton
                          onClick={() => onSelectSlug(item.id)}
                          sx={{minHeight: 52, px: 2.5, ...FOCUS_RING}}
                        >
                          <ListItemText
                            primary={item.title}
                            secondary={item.summary}
                            slotProps={{
                              primary: {sx: {fontWeight: 600, color: TEXT_PRIMARY, fontSize: '0.95rem'}},
                              secondary: {sx: {color: TEXT_META, fontSize: '0.85rem'}},
                            }}
                          />
                          <ArrowForwardIcon sx={{color: TEXT_META, ml: 1}} />
                        </ListItemButton>
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>
              )}

              <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5} sx={{justifyContent: 'space-between'}}>
                {prevThread ? (
                  <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => onSelectSlug(prevThread.id)}
                    sx={{minHeight: 46, borderColor: BORDER, color: TEXT_PRIMARY, justifyContent: 'flex-start', ...FOCUS_RING}}
                  >
                    {prevThread.title}
                  </Button>
                ) : (
                  <Box />
                )}
                {nextThread ? (
                  <Button
                    variant="outlined"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => onSelectSlug(nextThread.id)}
                    sx={{minHeight: 46, borderColor: BORDER, color: TEXT_PRIMARY, justifyContent: 'flex-end', ...FOCUS_RING}}
                  >
                    {nextThread.title}
                  </Button>
                ) : (
                  <Box />
                )}
              </Stack>
            </>
          )}
        </Stack>
      </Box>
    );
  }

  // ==================== MAIN FORUM INDEX (#docs) ====================
  const activeCat = FORUM_CATEGORIES.find((c) => c.id === categoryId);

  return (
    <Stack spacing={3}>
      <Box sx={{maxWidth: '70ch'}}>
        <Typography variant="h3" component="h1" sx={{fontWeight: 700, color: TEXT_PRIMARY}}>
          Docs &amp; Knowledge Base
        </Typography>
        <Typography variant="body1" sx={{mt: 1, color: TEXT_BODY, fontSize: '1.02rem', lineHeight: 1.65}}>
          One unified forum-style reference combining player setup guides, troubleshooting, FAQ, and 100 technical
          developer topics — with zero duplicate pages.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {xs: '1fr', md: '270px 1fr'},
          gap: 3,
          alignItems: 'start',
        }}
      >
        {isWide && <Box sx={{position: 'sticky', top: 84}}>{categoryRail}</Box>}

        <Stack spacing={2.5} sx={{minWidth: 0}}>
          {/* Search & Audience Controls */}
          <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5}>
            <TextField
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search all topics, settings, errors, crates, or flags…"
              fullWidth
              slotProps={{
                htmlInput: {'aria-label': 'Search documentation topics'},
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{color: TEXT_META}} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  minHeight: 46,
                  bgcolor: SURFACE_BG,
                  color: TEXT_PRIMARY,
                },
              }}
            />
            <Stack direction="row" spacing={1} sx={{flexShrink: 0}}>
              {(['all', 'player', 'developer'] as const).map((aud) => {
                const selected = audience === aud;
                const label = aud === 'all' ? 'All' : aud === 'player' ? 'Players' : 'Devs';
                return (
                  <Button
                    key={aud}
                    variant={selected ? 'contained' : 'outlined'}
                    aria-pressed={selected}
                    onClick={() => {
                      setAudience(aud);
                      setCategoryId('all');
                      setPage(1);
                    }}
                    sx={{
                      minHeight: 46,
                      px: 2,
                      borderColor: BORDER,
                      color: selected ? '#FFFFFF' : TEXT_PRIMARY,
                      fontWeight: 600,
                      ...FOCUS_RING,
                    }}
                  >
                    {label}
                  </Button>
                );
              })}
            </Stack>
          </Stack>

          {/* Mobile Quick Links */}
          {!isWide && (
            <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
              <Button
                variant="outlined"
                startIcon={<ChecklistIcon />}
                onClick={() => onSelectSlug('install')}
                sx={{minHeight: 44, borderColor: BORDER, color: TEXT_PRIMARY, ...FOCUS_RING}}
              >
                Install Checklist
              </Button>
              <Button
                variant="outlined"
                startIcon={<HelpIcon />}
                onClick={() => onSelectSlug('faq')}
                sx={{minHeight: 44, borderColor: BORDER, color: TEXT_PRIMARY, ...FOCUS_RING}}
              >
                Quick FAQ ({strings.help.items.length})
              </Button>
              {categoryId !== 'all' && (
                <Button
                  variant="text"
                  onClick={() => setCategoryId('all')}
                  sx={{minHeight: 44, color: ACCENT, ...FOCUS_RING}}
                >
                  Clear filter
                </Button>
              )}
            </Stack>
          )}

          {/* Live status count */}
          <Stack direction="row" sx={{justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1}}>
            <Typography variant="body2" sx={{color: TEXT_META, fontSize: '0.9rem'}} aria-live="polite">
              {activeCat ? `${activeCat.label} · ` : ''}
              Showing {pageItems.length} of {filtered.length} topics
            </Typography>
            {(search || categoryId !== 'all' || audience !== 'all') && (
              <Button
                size="small"
                onClick={() => {
                  setSearch('');
                  setCategoryId('all');
                  setAudience('all');
                  setPage(1);
                }}
                sx={{minHeight: 44, color: TEXT_PRIMARY, ...FOCUS_RING}}
              >
                Reset filters
              </Button>
            )}
          </Stack>

          {/* Forum Topic List */}
          {pageItems.length === 0 ? (
            <Paper
              elevation={0}
              sx={{p: 4, textAlign: 'center', bgcolor: SURFACE_BG, border: `1px solid ${BORDER}`, borderRadius: 2}}
            >
              <Typography variant="h6" sx={{color: TEXT_PRIMARY}}>
                No topics matched your search
              </Typography>
              <Typography variant="body2" sx={{mt: 1, color: TEXT_META}}>
                Try shorter keywords or reset filters to browse all {FORUM_THREADS.length} topics.
              </Typography>
            </Paper>
          ) : (
            <Paper
              elevation={0}
              sx={{bgcolor: SURFACE_BG, border: `1px solid ${BORDER}`, borderRadius: 2, overflow: 'hidden'}}
            >
              {/* Table Header Row (Desktop) */}
              <Box
                sx={{
                  display: {xs: 'none', sm: 'grid'},
                  gridTemplateColumns: '1fr 165px 80px',
                  px: 2.5,
                  py: 1.25,
                  bgcolor: '#1D1D1D',
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <Typography variant="caption" sx={{color: TEXT_META, fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                  Topic
                </Typography>
                <Typography variant="caption" sx={{color: TEXT_META, fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                  Category
                </Typography>
                <Typography variant="caption" sx={{color: TEXT_META, fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right'}}>
                  Read
                </Typography>
              </Box>

              <List disablePadding>
                {pageItems.map((thread, idx) => (
                  <React.Fragment key={thread.id}>
                    {idx > 0 && <Divider sx={{borderColor: '#262626'}} />}
                    <ListItemButton
                      onClick={() => onSelectSlug(thread.id)}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {xs: '1fr', sm: '1fr 165px 80px'},
                        gap: {xs: 1, sm: 2},
                        alignItems: 'center',
                        px: 2.5,
                        py: 2,
                        minHeight: 68,
                        '&:hover': {bgcolor: SURFACE_ELEV},
                        ...FOCUS_RING,
                      }}
                    >
                      <Box sx={{minWidth: 0}}>
                        <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 0.5, flexWrap: 'wrap'}}>
                          {thread.pinned && (
                            <PushPinIcon sx={{fontSize: 16, color: ACCENT}} titleAccess="Pinned topic" />
                          )}
                          <Typography
                            variant="subtitle1"
                            sx={{fontWeight: 600, color: TEXT_PRIMARY, fontSize: '1rem', lineHeight: 1.35}}
                          >
                            {thread.title}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{color: TEXT_BODY, fontSize: '0.9rem', lineHeight: 1.55}}>
                          {thread.summary}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.75} sx={{alignItems: 'center', flexWrap: 'wrap'}}>
                        <Chip
                          size="small"
                          label={thread.audience === 'player' ? 'Player' : 'Dev'}
                          sx={{
                            height: 24,
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            bgcolor: thread.audience === 'player' ? '#223B29' : '#232C47',
                            color: thread.audience === 'player' ? '#B7F5C4' : '#C8D8FF',
                          }}
                        />
                        <Typography variant="caption" sx={{color: TEXT_META, fontSize: '0.8rem'}}>
                          {thread.categoryLabel}
                        </Typography>
                      </Stack>

                      <Typography
                        variant="caption"
                        sx={{
                          color: TEXT_META,
                          fontSize: '0.85rem',
                          textAlign: {xs: 'left', sm: 'right'},
                          fontWeight: 500,
                        }}
                      >
                        {thread.readMinutes} min · {thread.sections.length}p
                      </Typography>
                    </ListItemButton>
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}

          {totalPages > 1 && (
            <Stack sx={{alignItems: 'center', pt: 2}}>
              <Pagination
                count={totalPages}
                page={safePage}
                onChange={(_, value) => {
                  setPage(value);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                color="primary"
                size="large"
                sx={{'& .MuiPaginationItem-root': {minWidth: 44, minHeight: 44, ...FOCUS_RING}}}
              />
            </Stack>
          )}
        </Stack>
      </Box>
    </Stack>
  );
}

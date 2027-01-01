import React, {useCallback, useMemo, useState} from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Pagination,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SearchIcon from '@mui/icons-material/Search';
import TerminalIcon from '@mui/icons-material/Terminal';
import {
  ALL_GUIDES,
  GUIDE_CATEGORIES,
  findGuideById,
  getCategoryMeta,
  type GuideCategoryId,
} from './data/guides.ts';

interface GuidesViewProps {
  activeGuideId: string | null;
  onOpenGuide: (id: string) => void;
  onBackToList: () => void;
  onOpenWiki: () => void;
  palette: {
    bg: string;
    surface1: string;
    surface2: string;
    chipBg: string;
    codeBg: string;
    border: string;
    accent: string;
    accentSoft: string;
    textSecondary: string;
  };
}

const PAGE_SIZE = 20;

export default function GuidesView({
  activeGuideId,
  onOpenGuide,
  onBackToList,
  onOpenWiki,
  palette,
}: GuidesViewProps) {
  const [category, setCategory] = useState<'all' | GuideCategoryId>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeGuide = useMemo(() => findGuideById(activeGuideId), [activeGuideId]);

  const activeIndex = useMemo(() => {
    if (!activeGuide) return -1;
    return ALL_GUIDES.findIndex((g) => g.id === activeGuide.id);
  }, [activeGuide]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_GUIDES.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (!q) return true;
      const body = g.sections.map((s) => `${s.heading} ${s.body}`).join(' ');
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        body.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  // ========== SINGLE TECHNICAL GUIDE READER (#guide/<id>) ==========
  if (activeGuide) {
    const cat = getCategoryMeta(activeGuide.category);
    const prevGuide = activeIndex > 0 ? ALL_GUIDES[activeIndex - 1] : null;
    const nextGuide =
      activeIndex >= 0 && activeIndex < ALL_GUIDES.length - 1
        ? ALL_GUIDES[activeIndex + 1]
        : null;
    const guideCode = `#${String(activeIndex + 1).padStart(3, '0')}`;

    return (
      <Stack spacing={3}>
        <Stack direction="row" sx={{justifyContent: 'space-between', flexWrap: 'wrap', gap: 1}}>
          <Button
            size="small"
            startIcon={<ArrowBackIcon fontSize="small" />}
            onClick={onBackToList}
            sx={{color: palette.textSecondary, '&:hover': {color: '#FFFFFF'}}}
          >
            All Dev Guides ({ALL_GUIDES.length})
          </Button>
          <Button
            size="small"
            startIcon={<MenuBookIcon fontSize="small" />}
            onClick={onOpenWiki}
            sx={{color: palette.textSecondary, '&:hover': {color: '#FFFFFF'}}}
          >
            Player Wiki
          </Button>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            p: {xs: 2.5, sm: 4},
            borderRadius: 1,
            bgcolor: '#141414',
            border: `1px solid ${palette.border}`,
          }}
        >
          <Stack spacing={2.5}>
            <Box>
              <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', mb: 1.5, alignItems: 'center'}}>
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: '"JetBrains Mono", monospace',
                    px: 1,
                    py: 0.3,
                    bgcolor: '#222222',
                    color: palette.accent,
                    borderRadius: 0.5,
                    fontWeight: 600,
                  }}
                >
                  DEV {guideCode}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: '"JetBrains Mono", monospace',
                    px: 1,
                    py: 0.3,
                    bgcolor: '#1E1E1E',
                    color: '#CFCFCF',
                    borderRadius: 0.5,
                  }}
                >
                  {cat.label}
                </Typography>
              </Stack>
              <Typography variant="h4" component="h1" sx={{fontWeight: 600, lineHeight: 1.25}}>
                {activeGuide.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.65}}>
                {activeGuide.summary}
              </Typography>
            </Box>

            <Divider sx={{borderColor: '#242424'}} />

            <Stack spacing={3}>
              {activeGuide.sections.map((section) => (
                <Box key={section.heading}>
                  <Typography
                    variant="subtitle1"
                    component="h2"
                    sx={{fontWeight: 600, mb: 0.75, color: '#F1F1F1'}}
                  >
                    {section.heading}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.8, fontSize: '0.94rem'}}>
                    {section.body}
                  </Typography>
                </Box>
              ))}
            </Stack>

            {activeGuide.code && (
              <Box sx={{pt: 0.5}}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{display: 'block', mb: 0.75, fontFamily: '"JetBrains Mono", monospace'}}
                >
                  {activeGuide.code.label}
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    bgcolor: '#0D0D0D',
                    border: `1px solid ${palette.border}`,
                    position: 'relative',
                    pr: 6,
                  }}
                >
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      overflowX: 'auto',
                      fontSize: '0.82rem',
                      lineHeight: 1.6,
                      fontFamily: '"JetBrains Mono", monospace',
                      color: '#E5E5E5',
                    }}
                  >
                    {activeGuide.code.content}
                  </Box>
                  <Tooltip title={copiedCode ? 'Copied' : 'Copy'}>
                    <IconButton
                      size="small"
                      aria-label="Copy snippet"
                      onClick={() => void handleCopy(activeGuide.code!.content)}
                      sx={{position: 'absolute', top: 8, right: 8}}
                    >
                      {copiedCode ? (
                        <CheckIcon fontSize="small" color="success" />
                      ) : (
                        <ContentCopyIcon fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            )}
          </Stack>
        </Paper>

        <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5} sx={{justifyContent: 'space-between'}}>
          {prevGuide ? (
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon fontSize="small" />}
              onClick={() => onOpenGuide(prevGuide.id)}
              sx={{justifyContent: 'flex-start', borderColor: palette.border, color: '#F1F1F1'}}
            >
              {prevGuide.title}
            </Button>
          ) : (
            <Box />
          )}
          {nextGuide ? (
            <Button
              variant="outlined"
              endIcon={<ArrowForwardIcon fontSize="small" />}
              onClick={() => onOpenGuide(nextGuide.id)}
              sx={{justifyContent: 'flex-end', borderColor: palette.border, color: '#F1F1F1'}}
            >
              {nextGuide.title}
            </Button>
          ) : (
            <Box />
          )}
        </Stack>
      </Stack>
    );
  }

  // ========== DEVELOPER SUBSYSTEM INDEX (#guides) ==========
  const showDirectory = category === 'all' && !search.trim();

  return (
    <Stack spacing={3.5}>
      <Stack
        direction={{xs: 'column', sm: 'row'}}
        spacing={2}
        sx={{justifyContent: 'space-between', alignItems: {xs: 'flex-start', sm: 'flex-end'}}}
      >
        <Box sx={{maxWidth: '68ch'}}>
          <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 0.75}}>
            <TerminalIcon sx={{fontSize: 18, color: palette.accent}} />
            <Typography
              variant="caption"
              sx={{
                fontFamily: '"JetBrains Mono", monospace',
                color: palette.accent,
                letterSpacing: '0.08em',
                fontWeight: 600,
              }}
            >
              DEV // {ALL_GUIDES.length} TECHNICAL GUIDES
            </Typography>
          </Stack>
          <Typography variant="h3" component="h1" sx={{fontWeight: 600}}>
            Developer Guides
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
            Source-level reference for contributors: Rust workspace crates, Android JNI/Java host, APK builds,
            mod formats, Cloudflare CDN proxy, diagnostics, and GitHub Actions workflows.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<MenuBookIcon fontSize="small" />}
          onClick={onOpenWiki}
          sx={{borderColor: palette.border, color: '#F1F1F1', flexShrink: 0}}
        >
          Player Wiki
        </Button>
      </Stack>

      <TextField
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Filter by crate, Java class, CLI flag, or path (e.g. build_apk.py, JNI, RTPATCH1)…"
        size="small"
        fullWidth
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
        <Chip
          label={`All (${ALL_GUIDES.length})`}
          clickable
          onClick={() => {
            setCategory('all');
            setPage(1);
          }}
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.75rem',
            bgcolor: category === 'all' ? palette.accent : '#1F1F1F',
            color: category === 'all' ? '#FFFFFF' : palette.textSecondary,
          }}
        />
        {GUIDE_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          const count = ALL_GUIDES.filter((g) => g.category === cat.id).length;
          return (
            <Chip
              key={cat.id}
              label={`${cat.label} (${count})`}
              clickable
              onClick={() => {
                setCategory(cat.id);
                setPage(1);
              }}
              sx={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '0.75rem',
                bgcolor: active ? palette.accent : '#1F1F1F',
                color: active ? '#FFFFFF' : palette.textSecondary,
              }}
            />
          );
        })}
      </Stack>

      {showDirectory ? (
        <Grid container spacing={2.5}>
          {GUIDE_CATEGORIES.map((cat) => {
            const items = ALL_GUIDES.filter((g) => g.category === cat.id);
            return (
              <Grid key={cat.id} size={{xs: 12, lg: 6}}>
                <Paper
                  elevation={0}
                  sx={{
                    height: '100%',
                    bgcolor: '#141414',
                    border: `1px solid ${palette.border}`,
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      px: 2.5,
                      py: 2,
                      bgcolor: '#1A1A1A',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{fontWeight: 600}}>
                        {cat.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {cat.description}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      onClick={() => {
                        setCategory(cat.id);
                        setPage(1);
                      }}
                      sx={{fontFamily: '"JetBrains Mono", monospace', flexShrink: 0, color: palette.accent}}
                    >
                      {items.length}
                    </Button>
                  </Box>
                  <Divider sx={{borderColor: '#242424'}} />
                  <List dense disablePadding>
                    {items.slice(0, 5).map((g, idx) => (
                      <React.Fragment key={g.id}>
                        {idx > 0 && <Divider sx={{borderColor: '#1E1E1E'}} />}
                        <ListItemButton onClick={() => onOpenGuide(g.id)} sx={{px: 2.5, py: 1}}>
                          <Typography
                            variant="caption"
                            sx={{
                              fontFamily: '"JetBrains Mono", monospace',
                              color: '#737373',
                              mr: 1.5,
                              flexShrink: 0,
                            }}
                          >
                            #{String(ALL_GUIDES.indexOf(g) + 1).padStart(3, '0')}
                          </Typography>
                          <ListItemText
                            primary={g.title}
                            slotProps={{primary: {variant: 'body2', noWrap: true, sx: {color: '#E5E5E5'}}}}
                          />
                        </ListItemButton>
                      </React.Fragment>
                    ))}
                  </List>
                  {items.length > 5 && (
                    <>
                      <Divider sx={{borderColor: '#242424'}} />
                      <Box sx={{px: 2.5, py: 1.25}}>
                        <Button
                          size="small"
                          endIcon={<ArrowForwardIcon fontSize="small" />}
                          onClick={() => {
                            setCategory(cat.id);
                            setPage(1);
                          }}
                          sx={{color: palette.textSecondary, '&:hover': {color: '#FFFFFF'}}}
                        >
                          View all {items.length} {cat.label} guides
                        </Button>
                      </Box>
                    </>
                  )}
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      ) : pageItems.length === 0 ? (
        <Paper elevation={0} sx={{p: 4, textAlign: 'center', bgcolor: '#141414', border: `1px solid ${palette.border}`}}>
          <Typography variant="body1">No developer guides matched your filter.</Typography>
        </Paper>
      ) : (
        <>
          <Paper
            elevation={0}
            sx={{bgcolor: '#141414', border: `1px solid ${palette.border}`, borderRadius: 1, overflow: 'hidden'}}
          >
            <List disablePadding>
              {pageItems.map((guide, idx) => {
                const cat = getCategoryMeta(guide.category);
                const num = ALL_GUIDES.indexOf(guide) + 1;
                return (
                  <React.Fragment key={guide.id}>
                    {idx > 0 && <Divider sx={{borderColor: '#222222'}} />}
                    <ListItemButton onClick={() => onOpenGuide(guide.id)} sx={{px: 2.5, py: 1.5}}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          color: palette.accent,
                          mr: 2,
                          flexShrink: 0,
                        }}
                      >
                        #{String(num).padStart(3, '0')}
                      </Typography>
                      <ListItemText
                        primary={guide.title}
                        secondary={guide.summary}
                        slotProps={{
                          primary: {variant: 'body2', sx: {fontWeight: 600, color: '#F1F1F1'}},
                          secondary: {variant: 'caption', sx: {color: palette.textSecondary}},
                        }}
                      />
                      <Chip
                        size="small"
                        label={cat.label}
                        sx={{
                          ml: 1.5,
                          display: {xs: 'none', sm: 'inline-flex'},
                          bgcolor: '#1F1F1F',
                          color: '#A3A3A3',
                          fontSize: '0.68rem',
                        }}
                      />
                    </ListItemButton>
                  </React.Fragment>
                );
              })}
            </List>
          </Paper>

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
              />
            </Stack>
          )}
        </>
      )}
    </Stack>
  );
}

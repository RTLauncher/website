import React, {useCallback, useMemo, useState} from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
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
import CodeIcon from '@mui/icons-material/Code';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SearchIcon from '@mui/icons-material/Search';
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

const PAGE_SIZE = 18;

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

  if (activeGuide) {
    const cat = getCategoryMeta(activeGuide.category);
    const prevGuide = activeIndex > 0 ? ALL_GUIDES[activeIndex - 1] : null;
    const nextGuide =
      activeIndex >= 0 && activeIndex < ALL_GUIDES.length - 1
        ? ALL_GUIDES[activeIndex + 1]
        : null;

    return (
      <Stack spacing={3}>
        <Stack direction="row" sx={{justifyContent: 'space-between', flexWrap: 'wrap', gap: 1}}>
          <Button
            size="small"
            startIcon={<ArrowBackIcon fontSize="small" />}
            onClick={onBackToList}
            sx={{color: palette.textSecondary, '&:hover': {color: '#FFFFFF'}}}
          >
            All Developer Guides ({ALL_GUIDES.length})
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
          elevation={1}
          sx={{
            p: {xs: 2.5, sm: 4},
            borderRadius: 1,
            bgcolor: palette.surface1,
          }}
        >
          <Stack spacing={2.5}>
            <Box>
              <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', mb: 1.5}}>
                <Chip size="small" label={cat.label} sx={{bgcolor: palette.chipBg, color: '#FFFFFF'}} />
                <Chip
                  size="small"
                  label={`Guide ${activeIndex + 1} of ${ALL_GUIDES.length}`}
                  sx={{bgcolor: palette.surface2, color: palette.textSecondary}}
                />
              </Stack>
              <Typography variant="h4" component="h1" sx={{fontWeight: 500, lineHeight: 1.25}}>
                {activeGuide.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.65}}>
                {activeGuide.summary}
              </Typography>
            </Box>

            <Divider />

            <Stack spacing={3}>
              {activeGuide.sections.map((section) => (
                <Box key={section.heading}>
                  <Typography variant="h6" component="h2" sx={{fontWeight: 500, mb: 0.75}}>
                    {section.heading}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{lineHeight: 1.75}}>
                    {section.body}
                  </Typography>
                </Box>
              ))}
            </Stack>

            {activeGuide.code && (
              <Box sx={{pt: 0.5}}>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.75}}>
                  {activeGuide.code.label}
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    bgcolor: palette.codeBg,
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
                      color: '#F1F1F1',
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

        <Stack
          direction={{xs: 'column', sm: 'row'}}
          spacing={1.5}
          sx={{justifyContent: 'space-between'}}
        >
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

  return (
    <Stack spacing={3}>
      <Stack
        direction={{xs: 'column', sm: 'row'}}
        spacing={2}
        sx={{justifyContent: 'space-between', alignItems: {xs: 'flex-start', sm: 'flex-end'}}}
      >
        <Box sx={{maxWidth: '68ch'}}>
          <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 0.5}}>
            <CodeIcon sx={{fontSize: 18, color: palette.textSecondary}} />
            <Typography variant="overline" color="text.secondary">
              Developer Documentation
            </Typography>
          </Stack>
          <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
            Dev Guides
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
            {ALL_GUIDES.length} engineering guides covering RTLauncher’s Rust crates, Android JNI host, APK builds,
            mod formats, CDN proxy, diagnostics, and CI. Looking for player instructions? Visit the Wiki.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<MenuBookIcon fontSize="small" />}
          onClick={onOpenWiki}
          sx={{borderColor: palette.border, color: '#F1F1F1', flexShrink: 0}}
        >
          Open Player Wiki
        </Button>
      </Stack>

      <TextField
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search developer guides by crate, file path, flag, or API…"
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
            bgcolor: category === 'all' ? palette.accent : palette.chipBg,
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
                bgcolor: active ? palette.accent : palette.chipBg,
                color: active ? '#FFFFFF' : palette.textSecondary,
              }}
            />
          );
        })}
      </Stack>

      {pageItems.length === 0 ? (
        <Paper elevation={1} sx={{p: 4, textAlign: 'center', borderRadius: 1}}>
          <Typography variant="body1">No developer guides matched your search.</Typography>
        </Paper>
      ) : (
        <>
          <Grid container spacing={2}>
            {pageItems.map((guide) => {
              const cat = getCategoryMeta(guide.category);
              return (
                <Grid key={guide.id} size={{xs: 12, sm: 6, lg: 4}}>
                  <Card elevation={1} sx={{height: '100%', borderRadius: 1}}>
                    <CardActionArea
                      onClick={() => onOpenGuide(guide.id)}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        justifyContent: 'flex-start',
                      }}
                    >
                      <CardContent sx={{flex: 1, width: '100%'}}>
                        <Chip
                          size="small"
                          label={cat.label}
                          sx={{
                            mb: 1.25,
                            height: 22,
                            fontSize: '0.7rem',
                            bgcolor: palette.surface2,
                            color: palette.textSecondary,
                          }}
                        />
                        <Typography variant="subtitle1" sx={{fontWeight: 500, mb: 0.75, lineHeight: 1.35}}>
                          {guide.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            lineHeight: 1.55,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {guide.summary}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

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

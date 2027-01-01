import React, {useMemo, useState} from 'react';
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
  InputAdornment,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SearchIcon from '@mui/icons-material/Search';
import {WIKI_ARTICLES} from './data/wikiArticles.ts';
import {WIKI_CATEGORIES, type WikiCategoryId} from './data/wikiTypes.ts';
import strings from '../strings.json';

interface WikiViewProps {
  activeSlug: string | null;
  onSelectSlug: (slug: string) => void;
  onOpenDevGuides: () => void;
  palette: {
    bg: string;
    surface1: string;
    surface2: string;
    chipBg: string;
    codeBg: string;
    border: string;
    accent: string;
    textSecondary: string;
  };
}

export default function WikiView({
  activeSlug,
  onSelectSlug,
  onOpenDevGuides,
  palette,
}: WikiViewProps) {
  const isWide = useMediaQuery('(min-width:960px)');
  const [search, setSearch] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const slug = activeSlug === 'faq' || activeSlug === 'install' ? activeSlug : activeSlug || 'overview';

  const article = useMemo(() => {
    if (slug === 'faq' || slug === 'install') return null;
    return WIKI_ARTICLES.find((a) => a.id === slug) ?? WIKI_ARTICLES[0];
  }, [slug]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return WIKI_ARTICLES;
    return WIKI_ARTICLES.filter((a) => {
      const text = a.sections
        .map((s) => `${s.heading} ${s.paragraphs.join(' ')} ${(s.steps ?? []).join(' ')}`)
        .join(' ');
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        text.toLowerCase().includes(q)
      );
    });
  }, [search]);

  const grouped = useMemo(() => {
    const map = new Map<WikiCategoryId, typeof WIKI_ARTICLES[number][]>();
    for (const cat of WIKI_CATEGORIES) map.set(cat.id, []);
    for (const item of filteredArticles) {
      map.get(item.category)?.push(item);
    }
    return map;
  }, [filteredArticles]);

  const installSteps = strings.install.steps;
  const doneCount = installSteps.filter((s) => checkedSteps[s.id]).length;
  const progress = installSteps.length > 0 ? Math.round((doneCount / installSteps.length) * 100) : 0;

  const sidebar = (
    <Stack spacing={2}>
      <TextField
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search player wiki…"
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

      <Paper elevation={1} sx={{borderRadius: 1, overflow: 'hidden', bgcolor: palette.surface1}}>
        <List dense disablePadding>
          <ListItemButton selected={slug === 'install'} onClick={() => onSelectSlug('install')}>
            <ListItemText
              primary="Install Checklist"
              slotProps={{primary: {variant: 'body2', fontWeight: slug === 'install' ? 600 : 400}}}
            />
          </ListItemButton>
          <ListItemButton selected={slug === 'faq'} onClick={() => onSelectSlug('faq')}>
            <ListItemText
              primary={`FAQ (${strings.help.items.length})`}
              slotProps={{primary: {variant: 'body2', fontWeight: slug === 'faq' ? 600 : 400}}}
            />
          </ListItemButton>
        </List>
        <Divider />
        {WIKI_CATEGORIES.map((cat) => {
          const items = grouped.get(cat.id) ?? [];
          if (items.length === 0) return null;
          return (
            <Box key={cat.id} sx={{py: 1}}>
              <Typography
                variant="caption"
                sx={{
                  px: 2,
                  py: 0.5,
                  display: 'block',
                  color: palette.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  fontWeight: 600,
                }}
              >
                {cat.label}
              </Typography>
              <List dense disablePadding>
                {items.map((item) => {
                  const selected = article?.id === item.id;
                  return (
                    <ListItemButton
                      key={item.id}
                      selected={selected}
                      onClick={() => onSelectSlug(item.id)}
                      sx={{
                        borderLeft: selected ? `3px solid ${palette.accent}` : '3px solid transparent',
                        pl: 1.75,
                      }}
                    >
                      <ListItemText
                        primary={item.title}
                        slotProps={{
                          primary: {
                            variant: 'body2',
                            fontWeight: selected ? 600 : 400,
                            sx: {color: selected ? '#FFFFFF' : '#CFCFCF'},
                          },
                        }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          );
        })}
        <Divider />
        <Box sx={{p: 1.5}}>
          <Button
            size="small"
            fullWidth
            endIcon={<ArrowForwardIcon fontSize="small" />}
            onClick={onOpenDevGuides}
            sx={{justifyContent: 'space-between', color: '#E5E5E5'}}
          >
            Developer Guides (100)
          </Button>
        </Box>
      </Paper>
    </Stack>
  );

  return (
    <Stack spacing={3}>
      <Box sx={{maxWidth: '68ch'}}>
        <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 0.5}}>
          <MenuBookIcon sx={{fontSize: 18, color: palette.textSecondary}} />
          <Typography variant="overline" color="text.secondary">
            Player Wiki
          </Typography>
        </Stack>
        <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
          RTLauncher Wiki
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
          Complete player manual for setup, accounts, worlds, touch controls, controllers, shaders, packs, mods, and
          troubleshooting. For code, builds, and Rust architecture, switch to Dev Guides.
        </Typography>
      </Box>

      {!isWide && (
        <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
          <Chip
            label="Install Checklist"
            clickable
            onClick={() => onSelectSlug('install')}
            sx={{bgcolor: slug === 'install' ? palette.accent : palette.chipBg, color: '#FFFFFF'}}
          />
          <Chip
            label={`FAQ (${strings.help.items.length})`}
            clickable
            onClick={() => onSelectSlug('faq')}
            sx={{bgcolor: slug === 'faq' ? palette.accent : palette.chipBg, color: '#FFFFFF'}}
          />
          {WIKI_ARTICLES.map((item) => (
            <Chip
              key={item.id}
              label={item.title}
              size="small"
              clickable
              onClick={() => onSelectSlug(item.id)}
              sx={{
                bgcolor: article?.id === item.id ? palette.accent : palette.chipBg,
                color: article?.id === item.id ? '#FFFFFF' : '#CFCFCF',
              }}
            />
          ))}
        </Stack>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {xs: '1fr', md: '280px 1fr'},
          gap: 3,
          alignItems: 'start',
        }}
      >
        {isWide && <Box sx={{position: 'sticky', top: 84}}>{sidebar}</Box>}

        <Paper elevation={1} sx={{p: {xs: 2.5, sm: 4}, borderRadius: 1, bgcolor: palette.surface1, minWidth: 0}}>
          {slug === 'install' && (
            <Stack spacing={3}>
              <Box>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.install.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1}}>
                  {strings.install.subtitle}
                </Typography>
              </Box>
              <Box>
                <Stack direction="row" sx={{justifyContent: 'space-between', mb: 1}}>
                  <Typography variant="body2" color="text.secondary">
                    {doneCount} {strings.install.progressMiddle} {installSteps.length} {strings.install.progressSuffix}
                  </Typography>
                  <Button size="small" onClick={() => setCheckedSteps({})}>
                    {strings.install.resetButton}
                  </Button>
                </Stack>
                <LinearProgress variant="determinate" value={progress} sx={{height: 6, borderRadius: 1}} />
              </Box>
              <Stack spacing={2}>
                {installSteps.map((step, idx) => (
                  <Box
                    key={step.id}
                    sx={{p: 2, borderRadius: 1, bgcolor: palette.surface2, border: `1px solid ${palette.border}`}}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={Boolean(checkedSteps[step.id])}
                          onChange={(e) =>
                            setCheckedSteps((prev) => ({...prev, [step.id]: e.target.checked}))
                          }
                        />
                      }
                      label={
                        <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                          {idx + 1}. {step.title}
                        </Typography>
                      }
                    />
                    <Typography variant="body2" color="text.secondary" sx={{pl: 4, lineHeight: 1.6}}>
                      {step.detail}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          )}

          {slug === 'faq' && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.help.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1}}>
                  {strings.help.subtitle}
                </Typography>
              </Box>
              <Box>
                {strings.help.items.map((item) => (
                  <Accordion key={item.question} disableGutters sx={{bgcolor: palette.surface2, mb: 1}}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="subtitle2" sx={{fontWeight: 500}}>
                        {item.question}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.7}}>
                        {item.answer}
                      </Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            </Stack>
          )}

          {article && (
            <Stack spacing={3}>
              <Box>
                <Chip
                  size="small"
                  label={WIKI_CATEGORIES.find((c) => c.id === article.category)?.label ?? article.category}
                  sx={{mb: 1.5, bgcolor: palette.chipBg, color: '#FFFFFF'}}
                />
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {article.title}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.65}}>
                  {article.summary}
                </Typography>
              </Box>

              <Divider />

              {article.sections.map((section) => (
                <Stack key={section.heading} spacing={1.5}>
                  <Typography variant="h6" component="h3" sx={{fontWeight: 500}}>
                    {section.heading}
                  </Typography>
                  {section.paragraphs.map((p, i) => (
                    <Typography key={i} variant="body1" color="text.secondary" sx={{lineHeight: 1.75}}>
                      {p}
                    </Typography>
                  ))}
                  {section.steps && (
                    <Box component="ol" sx={{m: 0, pl: 3, color: palette.textSecondary}}>
                      {section.steps.map((step, i) => (
                        <Typography key={i} component="li" variant="body2" sx={{mb: 1, lineHeight: 1.7}}>
                          {step}
                        </Typography>
                      ))}
                    </Box>
                  )}
                  {section.table && (
                    <TableContainer sx={{border: `1px solid ${palette.border}`, borderRadius: 1}}>
                      <Table size="small">
                        <TableHead sx={{bgcolor: palette.surface2}}>
                          <TableRow>
                            {section.table.headers.map((h) => (
                              <TableCell key={h} sx={{fontWeight: 600, color: '#FFFFFF'}}>
                                {h}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {section.table.rows.map((row, rIdx) => (
                            <TableRow key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <TableCell key={cIdx} sx={{color: cIdx === 0 ? '#F1F1F1' : palette.textSecondary}}>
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
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.75}}>
                        {section.code.label}
                      </Typography>
                      <Box
                        component="pre"
                        sx={{
                          m: 0,
                          p: 2,
                          overflowX: 'auto',
                          borderRadius: 1,
                          bgcolor: palette.codeBg,
                          border: `1px solid ${palette.border}`,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: '0.8rem',
                          lineHeight: 1.6,
                          color: '#F1F1F1',
                        }}
                      >
                        {section.code.content}
                      </Box>
                    </Box>
                  )}
                </Stack>
              ))}
            </Stack>
          )}
        </Paper>
      </Box>
    </Stack>
  );
}

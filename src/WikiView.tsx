import React, {useMemo, useState} from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChecklistIcon from '@mui/icons-material/Checklist';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SearchIcon from '@mui/icons-material/Search';
import {WIKI_ARTICLES} from './data/wikiArticles.ts';
import {WIKI_CATEGORIES, type WikiCategoryId} from './data/wikiTypes.ts';
import strings from '../strings.json';

interface WikiViewProps {
  activeSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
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

  const showHub = !activeSlug;
  const article = useMemo(() => {
    if (!activeSlug || activeSlug === 'faq' || activeSlug === 'install') return null;
    return WIKI_ARTICLES.find((a) => a.id === activeSlug) ?? WIKI_ARTICLES[0];
  }, [activeSlug]);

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
    const map = new Map<WikiCategoryId, (typeof WIKI_ARTICLES)[number][]>();
    for (const cat of WIKI_CATEGORIES) map.set(cat.id, []);
    for (const item of filteredArticles) {
      map.get(item.category)?.push(item);
    }
    return map;
  }, [filteredArticles]);

  const installSteps = strings.install.steps;
  const doneCount = installSteps.filter((s) => checkedSteps[s.id]).length;
  const progress = installSteps.length > 0 ? Math.round((doneCount / installSteps.length) * 100) : 0;

  // ========== PLAYER WIKI LANDING HUB (#wiki) ==========
  if (showHub) {
    return (
      <Stack spacing={4}>
        <Box sx={{maxWidth: '68ch'}}>
          <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 0.75}}>
            <MenuBookIcon sx={{fontSize: 18, color: palette.accent}} />
            <Typography variant="overline" sx={{color: palette.accent, letterSpacing: '0.08em'}}>
              Player Handbook
            </Typography>
          </Stack>
          <Typography variant="h3" component="h1" sx={{fontWeight: 600}}>
            RTLauncher Player Wiki
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.65}}>
            Plain-language help for players: installing the APK, signing in, setting up touch controls and
            controllers, importing shaders/packs/mods, and fixing common problems.
          </Typography>
        </Box>

        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search the player wiki (e.g. controls, shaders, Microsoft, 2 GB RAM)…"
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

        {/* Quick Player Actions */}
        <Grid container spacing={2}>
          <Grid size={{xs: 12, sm: 6}}>
            <Card elevation={1} sx={{height: '100%', borderRadius: 2, bgcolor: palette.surface1, border: `1px solid ${palette.border}`}}>
              <CardActionArea onClick={() => onSelectSlug('install')} sx={{height: '100%', p: 0.5}}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1}}>
                    <ChecklistIcon sx={{color: palette.accent}} />
                    <Typography variant="h6" sx={{fontWeight: 600}}>
                      Install Checklist
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                    Interactive 4-step walkthrough from downloading your APK to loading your first world.
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
          <Grid size={{xs: 12, sm: 6}}>
            <Card elevation={1} sx={{height: '100%', borderRadius: 2, bgcolor: palette.surface1, border: `1px solid ${palette.border}`}}>
              <CardActionArea onClick={() => onSelectSlug('faq')} sx={{height: '100%', p: 0.5}}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1}}>
                    <HelpOutlineIcon sx={{color: palette.accent}} />
                    <Typography variant="h6" sx={{fontWeight: 600}}>
                      FAQ ({strings.help.items.length} answers)
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                    Quick answers about ownership, RAM/storage minimums, accounts, controls, packs, mods, and fixes.
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>

        {/* Handbook Categories */}
        <Grid container spacing={2.5}>
          {WIKI_CATEGORIES.map((cat) => {
            const items = grouped.get(cat.id) ?? [];
            if (items.length === 0) return null;
            return (
              <Grid key={cat.id} size={{xs: 12, md: 6}}>
                <Paper
                  elevation={0}
                  sx={{
                    height: '100%',
                    borderRadius: 2,
                    bgcolor: palette.surface1,
                    border: `1px solid ${palette.border}`,
                    overflow: 'hidden',
                  }}
                >
                  <Box sx={{px: 2.5, pt: 2.25, pb: 1.5}}>
                    <Typography variant="subtitle1" sx={{fontWeight: 600}}>
                      {cat.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {cat.description}
                    </Typography>
                  </Box>
                  <Divider />
                  <List dense disablePadding>
                    {items.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <Divider sx={{borderColor: '#222222'}} />}
                        <ListItemButton onClick={() => onSelectSlug(item.id)} sx={{px: 2.5, py: 1.25}}>
                          <ListItemText
                            primary={item.title}
                            secondary={item.summary}
                            slotProps={{
                              primary: {variant: 'body2', sx: {fontWeight: 500, color: '#F1F1F1'}},
                              secondary: {variant: 'caption', sx: {color: palette.textSecondary}},
                            }}
                          />
                          <ArrowForwardIcon sx={{fontSize: 16, color: palette.textSecondary, ml: 1}} />
                        </ListItemButton>
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: palette.surface2,
            border: `1px solid ${palette.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="subtitle2" sx={{fontWeight: 600}}>
              Building from source or writing code?
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Technical documentation lives separately in Developer Guides (100 engineering articles).
            </Typography>
          </Box>
          <Button variant="outlined" endIcon={<ArrowForwardIcon />} onClick={onOpenDevGuides}>
            Open Dev Guides
          </Button>
        </Paper>
      </Stack>
    );
  }

  // ========== ARTICLE / CHECKLIST / FAQ READER (#wiki/<slug>) ==========
  const sidebar = (
    <Paper elevation={1} sx={{borderRadius: 1.5, overflow: 'hidden', bgcolor: palette.surface1}}>
      <List dense disablePadding>
        <ListItemButton onClick={() => onSelectSlug(null)}>
          <ArrowBackIcon sx={{fontSize: 16, mr: 1, color: palette.textSecondary}} />
          <ListItemText primary="Wiki Home" slotProps={{primary: {variant: 'body2', sx: {fontWeight: 600}}}} />
        </ListItemButton>
        <Divider />
        <ListItemButton selected={activeSlug === 'install'} onClick={() => onSelectSlug('install')}>
          <ListItemText
            primary="Install Checklist"
            slotProps={{primary: {variant: 'body2', sx: {fontWeight: activeSlug === 'install' ? 600 : 400}}}}
          />
        </ListItemButton>
        <ListItemButton selected={activeSlug === 'faq'} onClick={() => onSelectSlug('faq')}>
          <ListItemText
            primary={`FAQ (${strings.help.items.length})`}
            slotProps={{primary: {variant: 'body2', sx: {fontWeight: activeSlug === 'faq' ? 600 : 400}}}}
          />
        </ListItemButton>
      </List>
      <Divider />
      {WIKI_CATEGORIES.map((cat) => {
        const items = WIKI_ARTICLES.filter((a) => a.category === cat.id);
        return (
          <Box key={cat.id} sx={{py: 0.75}}>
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
                fontSize: '0.68rem',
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
                          sx: {fontWeight: selected ? 600 : 400, color: selected ? '#FFFFFF' : '#CFCFCF'},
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
    </Paper>
  );

  return (
    <Stack spacing={2.5}>
      <Box>
        <Button
          size="small"
          startIcon={<ArrowBackIcon fontSize="small" />}
          onClick={() => onSelectSlug(null)}
          sx={{color: palette.textSecondary, '&:hover': {color: '#FFFFFF'}}}
        >
          Back to Player Wiki
        </Button>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {xs: '1fr', md: '260px 1fr'},
          gap: 3,
          alignItems: 'start',
        }}
      >
        {isWide && <Box sx={{position: 'sticky', top: 84}}>{sidebar}</Box>}

        <Paper elevation={1} sx={{p: {xs: 2.5, sm: 4}, borderRadius: 2, bgcolor: palette.surface1, minWidth: 0}}>
          {activeSlug === 'install' && (
            <Stack spacing={3}>
              <Box>
                <Typography variant="h4" component="h1" sx={{fontWeight: 600}}>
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
                    sx={{p: 2, borderRadius: 1.5, bgcolor: palette.surface2, border: `1px solid ${palette.border}`}}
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

          {activeSlug === 'faq' && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h4" component="h1" sx={{fontWeight: 600}}>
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
                <Typography variant="h4" component="h1" sx={{fontWeight: 600}}>
                  {article.title}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.65}}>
                  {article.summary}
                </Typography>
              </Box>

              <Divider />

              {article.sections.map((section) => (
                <Stack key={section.heading} spacing={1.5}>
                  <Typography variant="h6" component="h2" sx={{fontWeight: 600}}>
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

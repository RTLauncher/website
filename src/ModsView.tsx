import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import ExtensionIcon from '@mui/icons-material/Extension';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SearchIcon from '@mui/icons-material/Search';
import {
  DEFAULT_GAME_VERSION,
  fetchModsForVersion,
  formatByteSize,
  isDirectInstallKind,
  latestVersion,
  queryMods,
  type ModProject,
  type ModSort,
  type ModsSnapshot,
} from '@rtlauncher/tools';

interface ModsViewProps {
  onOpenInCompiler: (modId: string) => void;
  onOpenExternal: (url: string) => void;
  palette: {
    surface1: string;
    surface2: string;
    chipBg: string;
    border: string;
    accent: string;
    accentSoft: string;
    textSecondary: string;
  };
}

const KIND_FILTERS: readonly {value: string; label: string}[] = [
  {value: 'all', label: 'All'},
  {value: 'mod', label: 'Content (.hmod)'},
  {value: 'native-mod', label: 'Native (.hnmod)'},
  {value: 'shader', label: 'Shaders'},
  {value: 'shaderpack', label: 'Shaderpacks'},
  {value: 'resourcepack', label: 'Resource Packs'},
  {value: 'datapack', label: 'Datapacks'},
  {value: 'modpack', label: 'Modpacks'},
];

const KIND_LABELS: Record<string, string> = {
  mod: 'Content (.hmod)',
  'native-mod': 'Native (.hnmod)',
  shader: 'Shader',
  shaderpack: 'Shaderpack',
  resourcepack: 'Resource Pack',
  datapack: 'Datapack',
  modpack: 'Modpack',
};

const formatDownloads = (count: number) => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
};

export default function ModsView({onOpenInCompiler, onOpenExternal, palette}: ModsViewProps) {
  const [snapshot, setSnapshot] = useState<ModsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<ModSort>('downloads');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ModProject | null>(null);
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const loadMods = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchModsForVersion({gameVersion: DEFAULT_GAME_VERSION});
      setSnapshot(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load mods index.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMods();
  }, [loadMods]);

  const result = useMemo(() => {
    if (!snapshot) return null;
    return queryMods(snapshot, {
      search,
      kinds: kindFilter === 'all' ? undefined : [kindFilter],
      category: category || undefined,
      sort,
      page,
      pageSize: 18,
    });
  }, [snapshot, search, kindFilter, category, sort, page]);

  const handleCopySha = useCallback(async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedSha(sha);
      window.setTimeout(() => setCopiedSha((cur) => (cur === sha ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  }, []);

  const selectedVersion = selected ? latestVersion(selected) : null;

  return (
    <Stack spacing={3}>
      <Box sx={{maxWidth: '68ch'}}>
        <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
          Mods Browser
        </Typography>
        <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
          Browse Mods
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, lineHeight: 1.6}}>
          Mods, shader packs, resource packs, and native mods compatible with RTLauncher ({DEFAULT_GAME_VERSION}).
          Native <code>.hnmod</code> entries require compiling via Tools.
        </Typography>
        {snapshot && (
          <Stack direction="row" spacing={1} useFlexGap sx={{mt: 2, flexWrap: 'wrap'}}>
            <Chip
              size="small"
              label={`Minecraft ${snapshot.gameVersion}`}
              sx={{bgcolor: palette.accentSoft, color: palette.accent, fontWeight: 500}}
            />
            <Chip size="small" label={`${snapshot.totalProjects} compatible projects`} />
            {snapshot.countsByKind.mod ? (
              <Chip size="small" label={`${snapshot.countsByKind.mod} content (.hmod)`} />
            ) : null}
            {snapshot.countsByKind['native-mod'] ? (
              <Chip size="small" label={`${snapshot.countsByKind['native-mod']} native (.hnmod)`} />
            ) : null}
          </Stack>
        )}
      </Box>

      {/* Search & Filter Controls */}
      <Stack spacing={2}>
        <Stack direction={{xs: 'column', md: 'row'}} spacing={1.5}>
          <TextField
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${DEFAULT_GAME_VERSION} mods, authors, or tags…`}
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
          <TextField
            select
            size="small"
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            sx={{minWidth: {xs: '100%', md: 180}}}
          >
            <MenuItem value="">All categories</MenuItem>
            {(snapshot?.categories ?? []).map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as ModSort);
              setPage(1);
            }}
            sx={{minWidth: {xs: '100%', md: 160}}}
          >
            <MenuItem value="downloads">Most downloaded</MenuItem>
            <MenuItem value="recent">Recently updated</MenuItem>
            <MenuItem value="name">Name (A–Z)</MenuItem>
          </TextField>
        </Stack>

        <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
          {KIND_FILTERS.map((kf) => {
            const active = kindFilter === kf.value;
            return (
              <Chip
                key={kf.value}
                label={kf.label}
                clickable
                onClick={() => {
                  setKindFilter(kf.value);
                  setPage(1);
                }}
                sx={{
                  bgcolor: active ? palette.accentSoft : palette.chipBg,
                  color: active ? palette.accent : undefined,
                  border: `1px solid ${active ? palette.accent : palette.border}`,
                  fontWeight: active ? 600 : 400,
                }}
              />
            );
          })}
        </Stack>
      </Stack>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadMods()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading && (
        <Grid container spacing={2}>
          {Array.from({length: 6}).map((_, idx) => (
            <Grid key={`mod-skel-${idx}`} size={{xs: 12, sm: 6, lg: 4}}>
              <Card elevation={0} sx={{border: `1px solid ${palette.border}`, bgcolor: palette.surface1}}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1.5}}>
                    <Skeleton variant="rounded" width={40} height={40} sx={{bgcolor: palette.surface2}} />
                    <Box sx={{flex: 1}}>
                      <Skeleton variant="text" width="60%" sx={{bgcolor: palette.surface2}} />
                      <Skeleton variant="text" width="40%" sx={{bgcolor: palette.surface2}} />
                    </Box>
                  </Stack>
                  <Skeleton variant="text" sx={{bgcolor: palette.surface2}} />
                  <Skeleton variant="text" width="80%" sx={{bgcolor: palette.surface2}} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && result && result.items.length === 0 && (
        <Alert severity="info">No {DEFAULT_GAME_VERSION} mods matched your search or filters.</Alert>
      )}

      {!loading && result && result.items.length > 0 && (
        <>
          <Grid container spacing={2}>
            {result.items.map((mod) => {
              const ver = latestVersion(mod);
              const direct = isDirectInstallKind(mod.kind);
              return (
                <Grid key={mod.id} size={{xs: 12, sm: 6, lg: 4}}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      bgcolor: palette.surface1,
                      border: `1px solid ${palette.border}`,
                      borderRadius: 1.5,
                    }}
                  >
                    <CardActionArea
                      onClick={() => setSelected(mod)}
                      sx={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}
                    >
                      <CardContent sx={{flex: 1, width: '100%'}}>
                        <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1.5}}>
                          <Avatar
                            src={mod.icon || undefined}
                            variant="rounded"
                            alt={mod.name}
                            sx={{width: 44, height: 44, bgcolor: palette.surface2, border: `1px solid ${palette.border}`}}
                          >
                            <ExtensionIcon fontSize="small" color="action" />
                          </Avatar>
                          <Box sx={{minWidth: 0, flex: 1}}>
                            <Typography variant="subtitle1" noWrap sx={{fontWeight: 600}}>
                              {mod.name || mod.id}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{display: 'block'}}>
                              {(mod.authors ?? []).slice(0, 2).join(', ') || mod.id}
                            </Typography>
                          </Box>
                        </Stack>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mb: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            minHeight: '2.6em',
                          }}
                        >
                          {mod.summary || 'No summary provided.'}
                        </Typography>

                        <Stack direction="row" spacing={0.75} useFlexGap sx={{flexWrap: 'wrap'}}>
                          <Chip
                            size="small"
                            label={KIND_LABELS[mod.kind] ?? mod.kind}
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              bgcolor: direct ? palette.chipBg : palette.accentSoft,
                              color: direct ? undefined : palette.accent,
                            }}
                          />
                          {ver && (
                            <Chip
                              size="small"
                              label={`v${ver.version}`}
                              sx={{height: 22, fontSize: '0.7rem'}}
                            />
                          )}
                          <Chip
                            size="small"
                            label={`${formatDownloads(mod.downloads ?? 0)} dl`}
                            sx={{height: 22, fontSize: '0.7rem'}}
                          />
                        </Stack>
                      </CardContent>
                    </CardActionArea>

                    <Divider />
                    <Stack direction="row" spacing={1} sx={{p: 1.25, justifyContent: 'space-between', alignItems: 'center'}}>
                      <Typography variant="caption" color="text.secondary">
                        {ver?.file?.size ? formatByteSize(ver.file.size) : ''}
                      </Typography>
                      <Stack direction="row" spacing={1}>
                        {!direct && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<BuildIcon fontSize="small" />}
                            onClick={() => onOpenInCompiler(mod.id)}
                          >
                            Compile
                          </Button>
                        )}
                        {ver?.file?.url && (
                          <Button
                            size="small"
                            variant={direct ? 'contained' : 'text'}
                            startIcon={<DownloadIcon fontSize="small" />}
                            onClick={() => onOpenExternal(ver.file.url)}
                          >
                            Get
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {result.totalPages > 1 && (
            <Stack sx={{alignItems: 'center', pt: 2}}>
              <Pagination
                count={result.totalPages}
                page={result.page}
                onChange={(_, value) => {
                  setPage(value);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                color="primary"
                shape="rounded"
              />
            </Stack>
          )}
        </>
      )}

      {/* Mod Details Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {bgcolor: palette.surface1, border: `1px solid ${palette.border}`},
          },
        }}
      >
        {selected && (
          <>
            <DialogTitle sx={{display: 'flex', alignItems: 'center', gap: 1.5, pr: 6}}>
              <Avatar src={selected.icon || undefined} variant="rounded" sx={{width: 40, height: 40, bgcolor: palette.surface2}}>
                <ExtensionIcon fontSize="small" />
              </Avatar>
              <Box sx={{minWidth: 0}}>
                <Typography variant="h6" noWrap>
                  {selected.name || selected.id}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {selected.id} · {(selected.authors ?? []).join(', ') || 'Unknown author'}
                </Typography>
              </Box>
              <IconButton
                aria-label="Close"
                onClick={() => setSelected(null)}
                sx={{position: 'absolute', right: 8, top: 8}}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Typography variant="body2" sx={{lineHeight: 1.6}}>
                  {selected.summary || 'No description available.'}
                </Typography>

                <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
                  <Chip size="small" label={KIND_LABELS[selected.kind] ?? selected.kind} />
                  {selected.license && <Chip size="small" label={selected.license} />}
                  {(selected.categories ?? []).map((cat) => (
                    <Chip key={cat} size="small" variant="outlined" label={cat} />
                  ))}
                </Stack>

                {selectedVersion && (
                  <Box sx={{p: 1.5, borderRadius: 1, bgcolor: palette.surface2, border: `1px solid ${palette.border}`}}>
                    <Stack spacing={0.75}>
                      <Typography variant="subtitle2">
                        Latest {selectedVersion.game} release: v{selectedVersion.version}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        File: {selectedVersion.file?.name} ({formatByteSize(selectedVersion.file?.size ?? 0)})
                        {selectedVersion.published ? ` · Published ${selectedVersion.published}` : ''}
                      </Typography>
                      {selectedVersion.file?.sha256 && (
                        <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
                          <Typography
                            variant="caption"
                            sx={{fontFamily: '"JetBrains Mono", monospace', wordBreak: 'break-all', color: palette.textSecondary}}
                          >
                            SHA-256: {selectedVersion.file.sha256}
                          </Typography>
                          <IconButton
                            size="small"
                            aria-label="Copy SHA-256"
                            onClick={() => void handleCopySha(selectedVersion.file.sha256)}
                          >
                            {copiedSha === selectedVersion.file.sha256 ? (
                              <CheckIcon fontSize="small" color="success" />
                            ) : (
                              <ContentCopyIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Stack>
                      )}
                    </Stack>
                  </Box>
                )}

                {selected.kind === 'native-mod' && (
                  <Alert severity="info">
                    Native <code>.hnmod</code> mods contain Rust mixins and must be compiled into the Android binary.
                    Open it in the Mod Compiler under Tools to extract static assets or trigger a native build.
                  </Alert>
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{px: 3, py: 2, gap: 1, flexWrap: 'wrap'}}>
              {selected.source && (
                <Button
                  size="small"
                  startIcon={<OpenInNewIcon fontSize="small" />}
                  onClick={() => onOpenExternal(selected.source)}
                >
                  Source
                </Button>
              )}
              {selected.kind === 'native-mod' && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<BuildIcon fontSize="small" />}
                  onClick={() => {
                    const id = selected.id;
                    setSelected(null);
                    onOpenInCompiler(id);
                  }}
                >
                  Open in Compiler
                </Button>
              )}
              {selectedVersion?.file?.url && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<DownloadIcon fontSize="small" />}
                  onClick={() => onOpenExternal(selectedVersion.file.url)}
                >
                  Download
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}

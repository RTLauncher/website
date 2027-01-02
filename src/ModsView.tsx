import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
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
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import ExtensionIcon from '@mui/icons-material/Extension';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  DEFAULT_GAME_VERSION,
  fetchModsForVersion,
  formatByteSize,
  isDirectInstallKind,
  isWasmModProject,
  latestVersion,
  queryMods,
  readCachedModsSnapshot,
  triggerDirectDownload,
  type ModProject,
  type ModSort,
  type ModsSnapshot,
} from '@rtlauncher/shared';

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
  {value: 'compatible', label: 'Compatible'},
  {value: 'mod', label: 'Content (.hmod)'},
  {value: 'native-mod', label: 'Native (.hnmod)'},
  {value: 'wasm-mod', label: 'WASM (Unsupported)'},
  {value: 'shader', label: 'Shaders'},
  {value: 'shaderpack', label: 'Shaderpacks'},
  {value: 'resourcepack', label: 'Resource Packs'},
  {value: 'datapack', label: 'Datapacks'},
  {value: 'modpack', label: 'Modpacks'},
  {value: 'all', label: 'All'},
];

const KIND_LABELS: Record<string, string> = {
  mod: 'Content',
  'native-mod': 'Native',
  'wasm-mod': 'WASM',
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

const formatCacheAge = (savedAt: number | null) => {
  if (!savedAt) return '';
  const mins = Math.floor((Date.now() - savedAt) / 60_000);
  if (mins < 1) return 'Cached just now';
  if (mins < 60) return `Cached ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `Cached ${hrs}h ago`;
};

function badgeFor(mod: ModProject): {label: string; tone: 'ok' | 'native' | 'wasm'} {
  if (mod.kind === 'native-mod') return {label: 'Native .hnmod', tone: 'native'};
  if (isWasmModProject(mod)) return {label: 'WASM (unsupported)', tone: 'wasm'};
  return {label: KIND_LABELS[mod.kind] ?? mod.kind, tone: 'ok'};
}

export default function ModsView({onOpenInCompiler, onOpenExternal, palette}: ModsViewProps) {
  const [snapshot, setSnapshot] = useState<ModsSnapshot | null>(null);
  const [cachedAt, setCachedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('compatible');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<ModSort>('downloads');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ModProject | null>(null);
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const loadMods = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      const cached = readCachedModsSnapshot(DEFAULT_GAME_VERSION);
      if (cached) {
        setSnapshot(cached.snapshot);
        setCachedAt(cached.savedAt);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    setError(null);
    try {
      const data = await fetchModsForVersion({
        gameVersion: DEFAULT_GAME_VERSION,
        forceRefresh,
      });
      setSnapshot(data);
      const saved = readCachedModsSnapshot(DEFAULT_GAME_VERSION);
      setCachedAt(saved?.savedAt ?? Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load mods index.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadMods(false);
  }, [loadMods]);

  const result = useMemo(() => {
    if (!snapshot) return null;
    if (kindFilter === 'compatible') {
      return queryMods(snapshot, {
        search,
        contentOnly: true,
        category: category || undefined,
        sort,
        page,
        pageSize: 18,
      });
    }
    return queryMods(snapshot, {
      search,
      kinds: kindFilter === 'all' ? undefined : [kindFilter],
      category: category || undefined,
      sort,
      page,
      pageSize: 18,
    });
  }, [snapshot, search, kindFilter, category, sort, page]);

  const compatibleCount = useMemo(() => {
    if (!snapshot) return 0;
    const totalMods = snapshot.countsByKind.mod ?? 0;
    const pureMods = Math.max(0, totalMods - (snapshot.wasmModCount ?? 0));
    return (
      pureMods +
      (snapshot.countsByKind.shader ?? 0) +
      (snapshot.countsByKind.shaderpack ?? 0) +
      (snapshot.countsByKind.resourcepack ?? 0) +
      (snapshot.countsByKind.datapack ?? 0) +
      (snapshot.countsByKind.modpack ?? 0)
    );
  }, [snapshot]);

  const handleCopySha = useCallback(async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedSha(sha);
      window.setTimeout(() => setCopiedSha((cur) => (cur === sha ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const selectedVersion = selected ? latestVersion(selected) : null;
  const selectedIsWasm = selected ? isWasmModProject(selected) : false;
  const selectedIsDirect = selected ? isDirectInstallKind(selected.kind, selectedIsWasm) : false;

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Stack
        direction={{xs: 'column', sm: 'row'}}
        spacing={2}
        sx={{justifyContent: 'space-between', alignItems: {xs: 'flex-start', sm: 'flex-end'}}}
      >
        <Box sx={{maxWidth: '64ch'}}>
          <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
            Mods Browser · Minecraft {DEFAULT_GAME_VERSION}
          </Typography>
          <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
            Browse Mods
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
            Filtered to compatible RTLauncher {DEFAULT_GAME_VERSION} packages. WASM code mods are separated because
            Android only loads pure content <code>.hmod</code> files directly.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{alignItems: 'center', flexShrink: 0}}>
          {cachedAt && (
            <Typography variant="caption" color="text.secondary">
              {formatCacheAge(cachedAt)}
            </Typography>
          )}
          <Tooltip title="Refresh mods cache">
            <span>
              <IconButton
                size="small"
                disabled={refreshing}
                onClick={() => void loadMods(true)}
                aria-label="Refresh mods list"
                sx={{
                  bgcolor: palette.chipBg,
                  '&:hover': {bgcolor: '#303030'},
                }}
              >
                <RefreshIcon
                  fontSize="small"
                  sx={{
                    animation: refreshing ? 'spin 900ms linear infinite' : 'none',
                    '@keyframes spin': {
                      from: {transform: 'rotate(0deg)'},
                      to: {transform: 'rotate(360deg)'},
                    },
                  }}
                />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Summary pills */}
      {snapshot && (
        <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
          <Chip
            size="small"
            label={`${compatibleCount} compatible`}
            sx={{bgcolor: 'rgba(76, 175, 80, 0.16)', color: '#81C784', fontWeight: 600}}
          />
          <Chip
            size="small"
            label={`${snapshot.countsByKind['native-mod'] ?? 0} native (.hnmod)`}
            sx={{bgcolor: '#222222', color: '#D4D4D4'}}
          />
          {(snapshot.wasmModCount ?? 0) > 0 && (
            <Chip
              size="small"
              label={`${snapshot.wasmModCount} WASM unsupported`}
              sx={{bgcolor: 'rgba(255, 167, 38, 0.14)', color: '#FFB74D'}}
            />
          )}
        </Stack>
      )}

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
            sx={{minWidth: {xs: '100%', md: 165}}}
          >
            <MenuItem value="downloads">Most downloaded</MenuItem>
            <MenuItem value="recent">Recently updated</MenuItem>
            <MenuItem value="name">Name (A–Z)</MenuItem>
          </TextField>
        </Stack>

        {/* Clean solid tonal filter chips */}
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
                  height: 32,
                  px: 0.5,
                  borderRadius: '999px',
                  border: 'none',
                  fontSize: '0.8rem',
                  fontWeight: active ? 600 : 500,
                  bgcolor: active ? palette.accent : '#222222',
                  color: active ? '#FFFFFF' : '#CFCFCF',
                  transition: 'background-color 140ms ease, color 140ms ease',
                  '&:hover': {
                    bgcolor: active ? '#D42632' : '#2E2E2E',
                  },
                }}
              />
            );
          })}
        </Stack>
      </Stack>

      {error && (
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            bgcolor: '#221617',
            border: '1px solid rgba(240, 50, 62, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="body2" color="#FF8A91">
            {error}
          </Typography>
          <Button size="small" variant="contained" onClick={() => void loadMods(true)}>
            Retry
          </Button>
        </Box>
      )}

      {loading && (
        <Grid container spacing={2}>
          {Array.from({length: 6}).map((_, idx) => (
            <Grid key={`mod-skel-${idx}`} size={{xs: 12, sm: 6, lg: 4}}>
              <Card
                elevation={0}
                sx={{borderRadius: 2.5, border: `1px solid ${palette.border}`, bgcolor: palette.surface1}}
              >
                <CardContent sx={{p: 2.25}}>
                  <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1.5}}>
                    <Skeleton variant="rounded" width={44} height={44} sx={{bgcolor: palette.surface2, borderRadius: 2}} />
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
        <Box
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 2.5,
            bgcolor: palette.surface1,
            border: `1px solid ${palette.border}`,
          }}
        >
          <Typography variant="subtitle1" sx={{fontWeight: 500}}>
            No {DEFAULT_GAME_VERSION} mods matched
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
            Try clearing your search query or switching the filter chip above.
          </Typography>
        </Box>
      )}

      {!loading && result && result.items.length > 0 && (
        <>
          <Grid container spacing={2}>
            {result.items.map((mod) => {
              const ver = latestVersion(mod);
              const wasmMod = isWasmModProject(mod);
              const direct = isDirectInstallKind(mod.kind, wasmMod);
              const badge = badgeFor(mod);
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
                      borderRadius: 2.5,
                      overflow: 'hidden',
                      transition: 'border-color 140ms ease, background-color 140ms ease',
                      '&:hover': {borderColor: '#3B3B3B'},
                    }}
                  >
                    <CardActionArea
                      onClick={() => setSelected(mod)}
                      sx={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}
                    >
                      <CardContent sx={{flex: 1, width: '100%', p: 2.25}}>
                        <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 1.5}}>
                          <Avatar
                            src={mod.icon || undefined}
                            variant="rounded"
                            alt={mod.name}
                            sx={{
                              width: 44,
                              height: 44,
                              borderRadius: 2,
                              bgcolor: palette.surface2,
                            }}
                          >
                            <ExtensionIcon fontSize="small" color="action" />
                          </Avatar>
                          <Box sx={{minWidth: 0, flex: 1}}>
                            <Typography variant="subtitle1" noWrap sx={{fontWeight: 600, lineHeight: 1.3}}>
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
                            mb: 1.75,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            minHeight: '2.7em',
                            lineHeight: 1.45,
                          }}
                        >
                          {mod.summary || 'No summary provided.'}
                        </Typography>

                        <Stack direction="row" spacing={0.75} useFlexGap sx={{flexWrap: 'wrap'}}>
                          <Chip
                            size="small"
                            label={badge.label}
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              bgcolor:
                                badge.tone === 'ok'
                                  ? 'rgba(76, 175, 80, 0.16)'
                                  : badge.tone === 'wasm'
                                    ? 'rgba(255, 167, 38, 0.16)'
                                    : '#262626',
                              color:
                                badge.tone === 'ok'
                                  ? '#81C784'
                                  : badge.tone === 'wasm'
                                    ? '#FFB74D'
                                    : '#D4D4D4',
                            }}
                          />
                          {ver && (
                            <Chip
                              size="small"
                              label={`v${ver.version}`}
                              sx={{height: 22, fontSize: '0.7rem', bgcolor: '#222222', color: '#CFCFCF'}}
                            />
                          )}
                          <Chip
                            size="small"
                            label={`${formatDownloads(mod.downloads ?? 0)}`}
                            sx={{height: 22, fontSize: '0.7rem', bgcolor: '#222222', color: '#9E9E9E'}}
                          />
                        </Stack>
                      </CardContent>
                    </CardActionArea>

                    <Divider sx={{borderColor: '#222222'}} />
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{px: 2, py: 1.25, justifyContent: 'space-between', alignItems: 'center', bgcolor: '#151515'}}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{fontFamily: '"JetBrains Mono", monospace'}}>
                        {ver?.file?.size ? formatByteSize(ver.file.size) : ''}
                      </Typography>
                      <Stack direction="row" spacing={0.75}>
                        {mod.kind === 'native-mod' && (
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<BuildIcon sx={{fontSize: 15}} />}
                            onClick={() => onOpenInCompiler(mod.id)}
                            sx={{color: '#E5E5E5', '&:hover': {bgcolor: '#262626'}}}
                          >
                            Compile
                          </Button>
                        )}
                        {ver?.file?.url && (
                          <Button
                            size="small"
                            variant={direct ? 'contained' : 'text'}
                            startIcon={<DownloadIcon sx={{fontSize: 15}} />}
                            onClick={() => triggerDirectDownload(ver.file.url, ver.file.name)}
                            sx={{
                              borderRadius: '999px',
                              px: 1.75,
                              ...(!direct ? {color: '#CFCFCF', '&:hover': {bgcolor: '#262626'}} : {}),
                            }}
                          >
                            Download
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

      {/* Polished Mod Details Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#1A1A1A',
              backgroundImage: 'none',
              borderRadius: 3.5,
              border: '1px solid #2A2A2A',
              overflow: 'hidden',
            },
          },
        }}
      >
        {selected && (
          <>
            <Box sx={{px: 3, pt: 3, pb: 2, display: 'flex', alignItems: 'center', gap: 2, position: 'relative'}}>
              <Avatar
                src={selected.icon || undefined}
                variant="rounded"
                sx={{width: 52, height: 52, borderRadius: 2.5, bgcolor: '#262626'}}
              >
                <ExtensionIcon />
              </Avatar>
              <Box sx={{minWidth: 0, flex: 1, pr: 4}}>
                <Typography variant="h6" noWrap sx={{fontWeight: 600}}>
                  {selected.name || selected.id}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {(selected.authors ?? []).join(', ') || selected.id}
                </Typography>
              </Box>
              <IconButton
                aria-label="Close"
                onClick={() => setSelected(null)}
                sx={{
                  position: 'absolute',
                  right: 16,
                  top: 16,
                  bgcolor: '#252525',
                  '&:hover': {bgcolor: '#333333'},
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <DialogContent sx={{px: 3, pt: 0, pb: 2.5}}>
              <Stack spacing={2.25}>
                <Typography variant="body2" color="#D4D4D4" sx={{lineHeight: 1.65}}>
                  {selected.summary || 'No description available.'}
                </Typography>

                <Stack direction="row" spacing={0.75} useFlexGap sx={{flexWrap: 'wrap'}}>
                  {(() => {
                    const b = badgeFor(selected);
                    return (
                      <Chip
                        size="small"
                        label={b.label}
                        sx={{
                          fontWeight: 600,
                          bgcolor:
                            b.tone === 'ok'
                              ? 'rgba(76, 175, 80, 0.16)'
                              : b.tone === 'wasm'
                                ? 'rgba(255, 167, 38, 0.16)'
                                : '#262626',
                          color:
                            b.tone === 'ok'
                              ? '#81C784'
                              : b.tone === 'wasm'
                                ? '#FFB74D'
                                : '#E5E5E5',
                        }}
                      />
                    );
                  })()}
                  {selected.license && (
                    <Chip size="small" label={selected.license} sx={{bgcolor: '#262626', color: '#CFCFCF'}} />
                  )}
                  {(selected.categories ?? []).map((cat) => (
                    <Chip key={cat} size="small" label={cat} sx={{bgcolor: '#222222', color: '#A3A3A3'}} />
                  ))}
                </Stack>

                {selectedIsWasm && (
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 167, 38, 0.1)',
                      border: '1px solid rgba(255, 167, 38, 0.28)',
                      alignItems: 'flex-start',
                    }}
                  >
                    <WarningAmberIcon sx={{color: '#FFB74D', fontSize: 20, mt: 0.2}} />
                    <Typography variant="body2" sx={{color: '#FFD599', lineHeight: 1.5}}>
                      This <code>.hmod</code> ships a <code>mod.wasm</code> code component. RTLauncher Android refuses
                      WASM inside content mods (showing &ldquo;Made for another version&rdquo;). Use a pure content{' '}
                      <code>.hmod</code> instead.
                    </Typography>
                  </Stack>
                )}

                {selected.kind === 'native-mod' && (
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      bgcolor: '#222222',
                      border: '1px solid #303030',
                      alignItems: 'flex-start',
                    }}
                  >
                    <BuildIcon sx={{color: '#D4D4D4', fontSize: 19, mt: 0.2}} />
                    <Typography variant="body2" sx={{color: '#CFCFCF', lineHeight: 1.5}}>
                      Native <code>.hnmod</code> mods contain Rust mixins and must be compiled into the Android binary.
                      Open it in Tools → Mod Compiler to extract static assets or prepare a native build.
                    </Typography>
                  </Stack>
                )}

                {selectedVersion && (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      bgcolor: '#131313',
                      border: '1px solid #242424',
                    }}
                  >
                    <Stack spacing={1.25}>
                      <Stack direction="row" sx={{justifyContent: 'space-between'}}>
                        <Typography variant="caption" color="text.secondary">
                          Version
                        </Typography>
                        <Typography variant="caption" sx={{fontWeight: 600, color: '#F1F1F1'}}>
                          v{selectedVersion.version} ({selectedVersion.game})
                        </Typography>
                      </Stack>
                      <Stack direction="row" sx={{justifyContent: 'space-between'}}>
                        <Typography variant="caption" color="text.secondary">
                          Package
                        </Typography>
                        <Typography variant="caption" sx={{color: '#E5E5E5', fontFamily: '"JetBrains Mono", monospace'}}>
                          {selectedVersion.file?.name}
                        </Typography>
                      </Stack>
                      <Stack direction="row" sx={{justifyContent: 'space-between'}}>
                        <Typography variant="caption" color="text.secondary">
                          Size / Published
                        </Typography>
                        <Typography variant="caption" sx={{color: '#CFCFCF'}}>
                          {formatByteSize(selectedVersion.file?.size ?? 0)}
                          {selectedVersion.published ? ` · ${selectedVersion.published}` : ''}
                        </Typography>
                      </Stack>
                      {selectedVersion.file?.sha256 && (
                        <>
                          <Divider sx={{borderColor: '#222222'}} />
                          <Stack direction="row" spacing={1} sx={{alignItems: 'center', justifyContent: 'space-between'}}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: '"JetBrains Mono", monospace',
                                wordBreak: 'break-all',
                                color: '#8E8E8E',
                                fontSize: '0.7rem',
                              }}
                            >
                              {selectedVersion.file.sha256}
                            </Typography>
                            <IconButton
                              size="small"
                              aria-label="Copy SHA-256"
                              onClick={() => void handleCopySha(selectedVersion.file.sha256)}
                              sx={{bgcolor: '#222222', flexShrink: 0, '&:hover': {bgcolor: '#303030'}}}
                            >
                              {copiedSha === selectedVersion.file.sha256 ? (
                                <CheckIcon sx={{fontSize: 15, color: '#81C784'}} />
                              ) : (
                                <ContentCopyIcon sx={{fontSize: 15}} />
                              )}
                            </IconButton>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </DialogContent>

            <Divider sx={{borderColor: '#262626'}} />
            <DialogActions sx={{px: 3, py: 2, gap: 1, justifyContent: 'space-between', flexWrap: 'wrap'}}>
              <Box>
                {selected.source && (
                  <Button
                    size="small"
                    startIcon={<OpenInNewIcon fontSize="small" />}
                    onClick={() => onOpenExternal(selected.source)}
                    sx={{color: '#CFCFCF', '&:hover': {bgcolor: '#262626'}}}
                  >
                    Source
                  </Button>
                )}
              </Box>
              <Stack direction="row" spacing={1}>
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
                    sx={{borderRadius: '999px', px: 2, borderColor: '#3A3A3A', color: '#F1F1F1'}}
                  >
                    Open in Compiler
                  </Button>
                )}
                {selectedVersion?.file?.url && (
                  <Button
                    size="small"
                    variant={selectedIsDirect ? 'contained' : 'outlined'}
                    startIcon={<DownloadIcon fontSize="small" />}
                    onClick={() =>
                      triggerDirectDownload(selectedVersion.file.url, selectedVersion.file.name)
                    }
                    sx={{
                      borderRadius: '999px',
                      px: 2.25,
                      ...(!selectedIsDirect ? {borderColor: '#3A3A3A', color: '#E5E5E5'} : {}),
                    }}
                  >
                    Download
                  </Button>
                )}
              </Stack>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}

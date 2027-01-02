import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  ANDROID_ABIS,
  DEFAULT_GAME_VERSION,
  SHARED_REPO,
  buildCompileWorkflowPayload,
  convertHnmodToHmod,
  formatByteSize,
  listCompiledArtifacts,
  sha256Hex,
  triggerDirectDownload,
  type AndroidAbi,
  type CompiledModArtifact,
  type ConvertHnmodResult,
} from '@rtlauncher/shared';

interface ToolsViewProps {
  initialModId?: string;
  onOpenExternal: (url: string) => void;
  palette: {
    surface1: string;
    surface2: string;
    codeBg: string;
    border: string;
    accent: string;
    accentSoft: string;
  };
}

function downloadBlob(bytes: Uint8Array | string, filename: string, mime: string) {
  const blobPart = typeof bytes === 'string' ? bytes : bytes.slice().buffer;
  const blob = new Blob([blobPart], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.setAttribute('data-skip-confirm', 'true');
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ToolsView({initialModId = '', onOpenExternal, palette}: ToolsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertHnmodResult | null>(null);
  const [inputSha, setInputSha] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [modId, setModId] = useState(initialModId);
  const [modUrl, setModUrl] = useState('');
  const [abi, setAbi] = useState<AndroidAbi>('arm64-v8a');
  const [androidRef, setAndroidRef] = useState('main');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [artifacts, setArtifacts] = useState<CompiledModArtifact[]>([]);

  useEffect(() => {
    if (initialModId) setModId(initialModId);
  }, [initialModId]);

  useEffect(() => {
    let active = true;
    listCompiledArtifacts()
      .then((list) => {
        if (active) setArtifacts(list);
      })
      .catch(() => {
        // Optional release listing
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setExtracting(true);
    setExtractError(null);
    setResult(null);
    setInputSha(null);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const [conv, sha] = await Promise.all([
        convertHnmodToHmod(buf, file.name),
        sha256Hex(buf),
      ]);
      setResult(conv);
      setInputSha(sha);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Failed to inspect archive.');
    } finally {
      setExtracting(false);
    }
  }, []);

  const workflow = useMemo(() => {
    try {
      return {
        data: buildCompileWorkflowPayload({
          modId: modId.trim() || undefined,
          modUrl: modUrl.trim() || undefined,
          abi,
          androidRef,
          gameVersion: DEFAULT_GAME_VERSION,
        }),
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : null,
      };
    }
  }, [modId, modUrl, abi, androidRef]);

  const ghCommand = useMemo(() => {
    if (!workflow.data) return '';
    const inputs = workflow.data.body.inputs;
    return [
      `gh workflow run compile-hnmod.yml -R ${SHARED_REPO}`,
      inputs.mod_id ? `-f mod_id=${inputs.mod_id}` : '',
      inputs.mod_url ? `-f mod_url=${inputs.mod_url}` : '',
      `-f abi=${inputs.abi}`,
      `-f android_ref=${inputs.android_ref}`,
      `-f game_version=${inputs.game_version}`,
    ]
      .filter(Boolean)
      .join(' ');
  }, [workflow.data]);

  const copyText = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  return (
    <Stack spacing={3.5}>
      <Box sx={{maxWidth: '64ch'}}>
        <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
          Tools
        </Typography>
        <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
          Mod Compiler
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
          Extract static content from <code>.hnmod</code> archives into <code>.hmod</code> locally, or prepare a
          native Android build for Rust mixin mods.
        </Typography>
      </Box>

      {/* Card 01: Content Extractor */}
      <Paper
        elevation={0}
        sx={{
          p: {xs: 2.5, sm: 3.5},
          bgcolor: palette.surface1,
          border: '1px solid #262626',
          borderRadius: 3.5,
        }}
      >
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={2} sx={{alignItems: 'center'}}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: '#232323',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Inventory2Icon sx={{color: palette.accent, fontSize: 22}} />
            </Box>
            <Box>
              <Typography variant="overline" sx={{color: palette.accent, letterSpacing: '0.08em', lineHeight: 1.2, display: 'block'}}>
                01 · Content Extractor
              </Typography>
              <Typography variant="h6" sx={{fontWeight: 600, lineHeight: 1.3}}>
                .hnmod → .hmod Package
              </Typography>
            </Box>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
            Runs entirely in your browser using <code>@rtlauncher/shared</code> (Rust WebAssembly). Content-only{' '}
            <code>.hmod</code> packages keep assets, data, and manifests; Rust mixin sources are stripped because{' '}
            <code>.hmod</code> cannot execute native code.
          </Typography>

          <input
            ref={fileInputRef}
            type="file"
            accept=".hnmod,.hmod,.zip"
            style={{display: 'none'}}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
          />

          <Box
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              py: 5,
              px: 3,
              textAlign: 'center',
              borderRadius: 3,
              border: `1.5px dashed ${dragging ? palette.accent : '#343434'}`,
              bgcolor: dragging ? palette.accentSoft : '#121212',
              cursor: 'pointer',
              transition: 'border-color 150ms ease, background-color 150ms ease',
              '&:hover': {
                borderColor: '#4D4D4D',
                bgcolor: '#151515',
              },
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                mx: 'auto',
                mb: 1.5,
                borderRadius: '50%',
                bgcolor: '#222222',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UploadFileIcon sx={{fontSize: 24, color: dragging ? palette.accent : '#D4D4D4'}} />
            </Box>
            <Typography variant="subtitle1" sx={{fontWeight: 500}}>
              Drop a <code>.hnmod</code> archive here
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5}}>
              or click to browse · supports .hnmod, .hmod, .zip
            </Typography>
          </Box>

          {extracting && <LinearProgress sx={{borderRadius: 1}} />}

          {extractError && (
            <Box sx={{p: 1.75, borderRadius: 2, bgcolor: '#221617', border: '1px solid rgba(240, 50, 62, 0.3)'}}>
              <Typography variant="body2" color="#FF8A91">
                {extractError}
              </Typography>
            </Box>
          )}

          {result && (
            <Stack spacing={2}>
              <Divider sx={{borderColor: '#252525'}} />

              <Stack direction="row" spacing={0.75} useFlexGap sx={{flexWrap: 'wrap'}}>
                <Chip
                  size="small"
                  label={result.engine === 'wasm' ? 'Rust WASM' : 'TS Fallback'}
                  sx={{bgcolor: palette.accent, color: '#FFFFFF', fontWeight: 600}}
                />
                {result.report.modId && (
                  <Chip size="small" label={result.report.modId} sx={{bgcolor: '#252525', color: '#E5E5E5'}} />
                )}
                {result.report.version && (
                  <Chip size="small" label={`v${result.report.version}`} sx={{bgcolor: '#252525', color: '#CFCFCF'}} />
                )}
                <Chip
                  size="small"
                  label={`${result.report.keptFiles.length} kept`}
                  sx={{bgcolor: 'rgba(76, 175, 80, 0.16)', color: '#81C784', fontWeight: 600}}
                />
                <Chip
                  size="small"
                  label={`${result.report.strippedNativeFiles.length} native stripped`}
                  sx={{bgcolor: '#252525', color: '#CFCFCF'}}
                />
              </Stack>

              {result.report.warnings.length > 0 && (
                <Stack
                  spacing={1}
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    bgcolor: 'rgba(255, 167, 38, 0.08)',
                    border: '1px solid rgba(255, 167, 38, 0.25)',
                  }}
                >
                  {result.report.warnings.map((w, idx) => (
                    <Stack key={idx} direction="row" spacing={1} sx={{alignItems: 'flex-start'}}>
                      <WarningAmberIcon sx={{fontSize: 17, color: '#FFB74D', mt: 0.2, flexShrink: 0}} />
                      <Typography variant="caption" sx={{color: '#FFD599', lineHeight: 1.5}}>
                        {w}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}

              {inputSha && (
                <Typography
                  variant="caption"
                  sx={{fontFamily: '"JetBrains Mono", monospace', wordBreak: 'break-all', color: '#8E8E8E'}}
                >
                  SHA-256: {inputSha}
                </Typography>
              )}

              <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.25}>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon fontSize="small" />}
                  disabled={result.report.keptFiles.length === 0}
                  onClick={() =>
                    downloadBlob(result.hmodBytes, result.report.outputFileName, 'application/zip')
                  }
                  sx={{borderRadius: '999px', px: 2.5}}
                >
                  Download {result.report.outputFileName} ({formatByteSize(result.hmodBytes.byteLength)})
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon fontSize="small" />}
                  onClick={() =>
                    downloadBlob(
                      JSON.stringify(result.report, null, 2),
                      `${result.report.outputFileName}.report.json`,
                      'application/json',
                    )
                  }
                  sx={{borderRadius: '999px', px: 2.25, borderColor: '#3A3A3A', color: '#E5E5E5'}}
                >
                  Report JSON
                </Button>
              </Stack>

              {result.report.strippedNativeFiles.length > 0 && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    bgcolor: '#121212',
                    border: '1px solid #242424',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.75}}>
                    Stripped native Rust / mixin files ({result.report.strippedNativeFiles.length})
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      maxHeight: 150,
                      overflow: 'auto',
                      fontSize: '0.75rem',
                      color: '#CFCFCF',
                      fontFamily: '"JetBrains Mono", monospace',
                    }}
                  >
                    {result.report.strippedNativeFiles.join('\n')}
                  </Box>
                </Box>
              )}
            </Stack>
          )}
        </Stack>
      </Paper>

      {/* Card 02: Native Android Compiler */}
      <Paper
        elevation={0}
        sx={{
          p: {xs: 2.5, sm: 3.5},
          bgcolor: palette.surface1,
          border: '1px solid #262626',
          borderRadius: 3.5,
        }}
      >
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={2} sx={{alignItems: 'center'}}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: '#232323',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BuildIcon sx={{color: palette.accent, fontSize: 22}} />
            </Box>
            <Box>
              <Typography variant="overline" sx={{color: palette.accent, letterSpacing: '0.08em', lineHeight: 1.2, display: 'block'}}>
                02 · Native Compiler
              </Typography>
              <Typography variant="h6" sx={{fontWeight: 600, lineHeight: 1.3}}>
                Android Native Build (GitHub Actions)
              </Typography>
            </Box>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
            Generate a build dispatch for <code>RTLauncher/shared</code> (<code>compile-hnmod.yml</code>) to compile
            Rust mixin mods against <code>RTLauncher/android</code>.
          </Typography>

          <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5}>
            <TextField
              label="Registry Mod ID"
              placeholder="e.g. 3dskinlayers"
              value={modId}
              onChange={(e) => setModId(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label="Or HTTPS .hnmod URL"
              placeholder="https://…"
              value={modUrl}
              onChange={(e) => setModUrl(e.target.value)}
              size="small"
              fullWidth
            />
          </Stack>

          <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5}>
            <TextField
              select
              label="Target ABI"
              value={abi}
              onChange={(e) => setAbi(e.target.value as AndroidAbi)}
              size="small"
              sx={{minWidth: {xs: '100%', sm: 200}}}
            >
              {ANDROID_ABIS.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="RTLauncher/android ref"
              value={androidRef}
              onChange={(e) => setAndroidRef(e.target.value)}
              size="small"
              sx={{minWidth: {xs: '100%', sm: 200}}}
            />
          </Stack>

          {ghCommand && (
            <Box
              sx={{
                pl: 2,
                pr: 1,
                py: 1.25,
                borderRadius: 2,
                bgcolor: '#121212',
                border: '1px solid #242424',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Typography
                component="code"
                sx={{
                  flex: 1,
                  fontSize: '0.78rem',
                  fontFamily: '"JetBrains Mono", monospace',
                  color: '#E5E5E5',
                  wordBreak: 'break-all',
                }}
              >
                {ghCommand}
              </Typography>
              <Tooltip title={copiedKey === 'cmd' ? 'Copied' : 'Copy command'}>
                <IconButton
                  size="small"
                  onClick={() => void copyText('cmd', ghCommand)}
                  sx={{bgcolor: '#222222', flexShrink: 0, '&:hover': {bgcolor: '#303030'}}}
                >
                  {copiedKey === 'cmd' ? (
                    <CheckIcon sx={{fontSize: 16, color: '#81C784'}} />
                  ) : (
                    <ContentCopyIcon sx={{fontSize: 16}} />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          )}

          {workflow.error && (modId || modUrl) && (
            <Typography variant="caption" sx={{color: '#FFB74D'}}>
              {workflow.error}
            </Typography>
          )}

          <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.25} useFlexGap sx={{flexWrap: 'wrap'}}>
            <Button
              variant="contained"
              startIcon={<OpenInNewIcon fontSize="small" />}
              onClick={() =>
                onOpenExternal(`https://github.com/${SHARED_REPO}/actions/workflows/compile-hnmod.yml`)
              }
              sx={{borderRadius: '999px', px: 2.5}}
            >
              Open Compiler Workflow
            </Button>
            <Button
              variant="outlined"
              disabled={!workflow.data}
              startIcon={
                copiedKey === 'json' ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />
              }
              onClick={() =>
                workflow.data && void copyText('json', JSON.stringify(workflow.data.body, null, 2))
              }
              sx={{borderRadius: '999px', px: 2.25, borderColor: '#3A3A3A', color: '#E5E5E5'}}
            >
              {copiedKey === 'json' ? 'Copied JSON' : 'Copy API JSON'}
            </Button>
          </Stack>

          {artifacts.length > 0 && (
            <>
              <Divider sx={{borderColor: '#252525'}} />
              <Stack spacing={1}>
                <Typography variant="subtitle2" sx={{fontWeight: 600}}>
                  Published compiled artifacts
                </Typography>
                {artifacts.map((art) => (
                  <Stack
                    key={art.name}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: '#131313',
                      border: '1px solid #242424',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box sx={{minWidth: 0}}>
                      <Typography variant="body2" noWrap>
                        {art.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatByteSize(art.size)}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<DownloadIcon fontSize="small" />}
                      onClick={() => triggerDirectDownload(art.url, art.name)}
                      sx={{borderRadius: '999px', px: 2}}
                    >
                      Download
                    </Button>
                  </Stack>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}

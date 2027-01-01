import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import {
  ANDROID_ABIS,
  DEFAULT_GAME_VERSION,
  TOOLS_REPO,
  buildCompileWorkflowPayload,
  convertHnmodToHmod,
  formatByteSize,
  listCompiledArtifacts,
  sha256Hex,
  type AndroidAbi,
  type CompiledModArtifact,
  type ConvertHnmodResult,
} from '@rtlauncher/tools';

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
  const blobPart =
    typeof bytes === 'string'
      ? bytes
      : bytes.slice().buffer;
  const blob = new Blob([blobPart], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ToolsView({initialModId = '', onOpenExternal, palette}: ToolsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Content Extractor state (.hnmod -> .hmod)
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertHnmodResult | null>(null);
  const [inputSha, setInputSha] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // Native Compiler workflow builder state
  const [modId, setModId] = useState(initialModId);
  const [modUrl, setModUrl] = useState('');
  const [abi, setAbi] = useState<AndroidAbi>('arm64-v8a');
  const [androidRef, setAndroidRef] = useState('main');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [artifacts, setArtifacts] = useState<CompiledModArtifact[]>([]);

  useEffect(() => {
    if (initialModId) {
      setModId(initialModId);
    }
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
    const args = [
      `gh workflow run compile-hnmod.yml -R ${TOOLS_REPO}`,
      inputs.mod_id ? `-f mod_id=${inputs.mod_id}` : '',
      inputs.mod_url ? `-f mod_url=${inputs.mod_url}` : '',
      `-f abi=${inputs.abi}`,
      `-f android_ref=${inputs.android_ref}`,
      `-f game_version=${inputs.game_version}`,
    ].filter(Boolean);
    return args.join(' ');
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
    <Stack spacing={3}>
      <Box sx={{maxWidth: '68ch'}}>
        <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
          Tools
        </Typography>
        <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
          Mod Compiler
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, lineHeight: 1.6}}>
          Convert static content from <code>.hnmod</code> archives into <code>.hmod</code> right in your browser,
          or prepare a native Android compilation run for Rust mixin mods.
        </Typography>
      </Box>

      <Alert severity="info">
        <strong>.hnmod vs .hmod:</strong> Native mods (<code>.hnmod</code>) contain Rust source mixins that must be
        compiled into the Android binary (<code>.so</code> / APK). Content mods (<code>.hmod</code>) only hold assets,
        data, and manifest files — they cannot execute arbitrary Rust code.
      </Alert>

      {/* 1. Browser Content Extractor (.hnmod -> .hmod) */}
      <Paper
        elevation={0}
        sx={{
          p: {xs: 2.5, sm: 3},
          bgcolor: palette.surface1,
          border: `1px solid ${palette.border}`,
          borderRadius: 1.5,
        }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h6" sx={{fontWeight: 600}}>
              1. Content Extractor (<code>.hnmod</code> → <code>.hmod</code>)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
              Runs locally using the shared <code>@rtlauncher/tools</code> backend (Rust WebAssembly when available).
              Nothing is uploaded to any server.
            </Typography>
          </Box>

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
              p: 4,
              textAlign: 'center',
              borderRadius: 1.5,
              border: `2px dashed ${dragging ? palette.accent : palette.border}`,
              bgcolor: dragging ? palette.accentSoft : palette.surface2,
              cursor: 'pointer',
              transition: 'border-color 150ms ease, background-color 150ms ease',
            }}
          >
            <UploadFileIcon sx={{fontSize: 36, color: dragging ? palette.accent : 'text.secondary', mb: 1}} />
            <Typography variant="subtitle1" sx={{fontWeight: 500}}>
              Drop a <code>.hnmod</code> file here or click to select
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Accepts <code>.hnmod</code>, <code>.hmod</code>, or <code>.zip</code> archives
            </Typography>
          </Box>

          {extracting && <LinearProgress />}

          {extractError && <Alert severity="error">{extractError}</Alert>}

          {result && (
            <Stack spacing={2}>
              <Divider />
              <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
                <Chip
                  size="small"
                  label={result.engine === 'wasm' ? 'Engine: Rust WASM' : 'Engine: TypeScript fallback'}
                  sx={{bgcolor: palette.accentSoft, color: palette.accent, fontWeight: 500}}
                />
                {result.report.modId && <Chip size="small" label={`ID: ${result.report.modId}`} />}
                {result.report.version && <Chip size="small" label={`v${result.report.version}`} />}
                <Chip size="small" label={`${result.report.keptFiles.length} kept`} />
                <Chip size="small" label={`${result.report.strippedNativeFiles.length} native stripped`} />
              </Stack>

              {inputSha && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{fontFamily: '"JetBrains Mono", monospace', wordBreak: 'break-all'}}
                >
                  Input SHA-256: {inputSha}
                </Typography>
              )}

              {result.report.warnings.map((w, idx) => (
                <Alert key={idx} severity={result.report.requiresNativeCompile ? 'warning' : 'info'}>
                  {w}
                </Alert>
              ))}

              <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5}>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon fontSize="small" />}
                  disabled={result.report.keptFiles.length === 0}
                  onClick={() =>
                    downloadBlob(
                      result.hmodBytes,
                      result.report.outputFileName,
                      'application/zip',
                    )
                  }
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
                >
                  Download Report JSON
                </Button>
              </Stack>

              {result.report.strippedNativeFiles.length > 0 && (
                <Box sx={{p: 1.5, borderRadius: 1, bgcolor: palette.codeBg, border: `1px solid ${palette.border}`}}>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.75}}>
                    Stripped native Rust / mixin files ({result.report.strippedNativeFiles.length}):
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      maxHeight: 160,
                      overflow: 'auto',
                      fontSize: '0.75rem',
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

      {/* 2. Native Android Compiler (GitHub Actions) */}
      <Paper
        elevation={0}
        sx={{
          p: {xs: 2.5, sm: 3},
          bgcolor: palette.surface1,
          border: `1px solid ${palette.border}`,
          borderRadius: 1.5,
        }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h6" sx={{fontWeight: 600}}>
              2. Native Android Compiler (<code>compile-hnmod.yml</code>)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
              Compile Rust mixin mods against <code>RTLauncher/android</code> on GitHub Actions using the Rust CLI
              and Android NDK.
            </Typography>
          </Box>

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
              sx={{minWidth: 180}}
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
              sx={{minWidth: 180}}
            />
          </Stack>

          {ghCommand && (
            <Box sx={{p: 1.5, borderRadius: 1, bgcolor: palette.codeBg, border: `1px solid ${palette.border}`}}>
              <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.75}}>
                GitHub CLI command:
              </Typography>
              <Typography
                component="code"
                sx={{fontSize: '0.78rem', fontFamily: '"JetBrains Mono", monospace', wordBreak: 'break-all'}}
              >
                {ghCommand}
              </Typography>
            </Box>
          )}

          {workflow.error && (modId || modUrl) && (
            <Alert severity="warning">{workflow.error}</Alert>
          )}

          <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5} useFlexGap sx={{flexWrap: 'wrap'}}>
            <Button
              variant="contained"
              startIcon={<OpenInNewIcon fontSize="small" />}
              onClick={() =>
                onOpenExternal(`https://github.com/${TOOLS_REPO}/actions/workflows/compile-hnmod.yml`)
              }
            >
              Open Compiler Workflow
            </Button>
            <Button
              variant="outlined"
              disabled={!ghCommand}
              startIcon={copiedKey === 'cmd' ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
              onClick={() => void copyText('cmd', ghCommand)}
            >
              {copiedKey === 'cmd' ? 'Copied command' : 'Copy gh command'}
            </Button>
            <Button
              variant="outlined"
              disabled={!workflow.data}
              startIcon={copiedKey === 'json' ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
              onClick={() =>
                workflow.data && void copyText('json', JSON.stringify(workflow.data.body, null, 2))
              }
            >
              {copiedKey === 'json' ? 'Copied payload' : 'Copy API JSON'}
            </Button>
          </Stack>

          {artifacts.length > 0 && (
            <>
              <Divider />
              <Box>
                <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 1}}>
                  <BuildIcon fontSize="small" color="action" />
                  <Typography variant="subtitle2">Published compiled artifacts</Typography>
                </Stack>
                <Stack spacing={1}>
                  {artifacts.map((art) => (
                    <Stack
                      key={art.name}
                      direction="row"
                      spacing={1.5}
                      sx={{
                        p: 1.25,
                        borderRadius: 1,
                        bgcolor: palette.surface2,
                        border: `1px solid ${palette.border}`,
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
                        startIcon={<DownloadIcon fontSize="small" />}
                        onClick={() => onOpenExternal(art.url)}
                      >
                        Download
                      </Button>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}

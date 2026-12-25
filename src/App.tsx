import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  CircularProgress,
  Collapse,
  Container,
  CssBaseline,
  Divider,
  Drawer,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tabs,
  TextField,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
  createTheme,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import CodeIcon from '@mui/icons-material/Code';
import CommitIcon from '@mui/icons-material/Commit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GitHubIcon from '@mui/icons-material/GitHub';
import HelpIcon from '@mui/icons-material/Help';
import InstagramIcon from '@mui/icons-material/Instagram';
import MenuIcon from '@mui/icons-material/Menu';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PaletteIcon from '@mui/icons-material/Palette';
import PersonIcon from '@mui/icons-material/Person';
import PublicIcon from '@mui/icons-material/Public';
import SearchIcon from '@mui/icons-material/Search';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import TelegramIcon from '@mui/icons-material/Telegram';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import TuneIcon from '@mui/icons-material/Tune';
import WbTwilightIcon from '@mui/icons-material/WbTwilight';
import strings from '../strings.json';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});

const REPO_URL = strings.links.repoUrl;
const API_BASE = strings.links.apiBase;
const RELEASES_URL = strings.links.releasesUrl;
const ISSUES_URL = strings.links.issuesUrl;

type ScreenId = 'home' | 'docs' | 'requirements' | 'releases';
type StuffCategory = 'all' | 'play' | 'controls' | 'visuals';

interface GitHubAsset {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
}

interface GitHubRelease {
  id: number;
  name: string | null;
  tag_name: string;
  published_at: string | null;
  created_at: string;
  prerelease: boolean;
  html_url: string;
  body: string | null;
  assets: GitHubAsset[];
}

interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

interface StuffMeta {
  category: Exclude<StuffCategory, 'all'>;
  IconComponent: React.ElementType;
}

const STUFF_META: Record<string, StuffMeta> = {
  shaders: {category: 'visuals', IconComponent: WbTwilightIcon},
  controllers: {category: 'controls', IconComponent: SportsEsportsIcon},
  singleplayer: {category: 'play', IconComponent: PublicIcon},
  multiplayer: {category: 'play', IconComponent: PersonIcon},
  'touch-controls': {category: 'controls', IconComponent: TouchAppIcon},
  'resource-packs': {category: 'visuals', IconComponent: PaletteIcon},
  skins: {category: 'visuals', IconComponent: TuneIcon},
  native: {category: 'play', IconComponent: SmartphoneIcon},
  telemetry: {category: 'play', IconComponent: BugReportIcon},
};

const SCREEN_IDS: readonly ScreenId[] = ['home', 'docs', 'requirements', 'releases'];

const HOME_ANCHORS = new Set(['about', 'stuff']);
const DOCS_ANCHORS = new Set([
  'guides',
  'install',
  'build',
  'help',
  ...strings.docs.guides.map((g) => g.id),
]);
const RELEASES_ANCHORS = new Set(['commits']);

const TOP_NAV: readonly {id: ScreenId; label: string}[] = [
  {id: 'home', label: strings.header.topNav.home},
  {id: 'docs', label: strings.header.topNav.docs},
  {id: 'requirements', label: strings.header.topNav.requirements},
  {id: 'releases', label: strings.header.topNav.releases},
];

const MOBILE_NAV: readonly {id: ScreenId; hash: string; label: string}[] = [
  {id: 'home', hash: '#home', label: strings.header.mobileNav.home},
  {id: 'docs', hash: '#docs', label: strings.header.mobileNav.docs},
  {id: 'requirements', hash: '#requirements', label: strings.header.mobileNav.requirements},
  {id: 'releases', hash: '#releases', label: strings.header.mobileNav.releases},
];

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {dateStyle: 'medium'});
};

const formatRelativeTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w ago`;
};

const safeHref = (url: string | null | undefined, fallback: string) => {
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
};

function BrandIcon({height = 32}: {height?: number}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="29.75 26 48.5 56"
      width={(height * 48.5) / 56}
      height={height}
      aria-hidden="true"
      style={{display: 'block'}}
    >
      <path fill="#FFFFFF" d="M54,26 L78.25,40 L54,54 L29.75,40 Z" />
      <path fill="#E6E6E6" d="M29.75,40 L54,54 L54,82 L29.75,68 Z" />
      <path fill="#CCCCCC" d="M54,54 L78.25,40 L78.25,68 L54,82 Z" />
    </svg>
  );
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe =
    /(\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|~~([^~]+)~~|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*([^*]+)\*|_([^_]+)_|(https?:\/\/[^\s<>)]+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const key = `${keyPrefix}-${tokenIdx++}`;
    if (match[2] !== undefined || match[3] !== undefined) {
      nodes.push(
        <Box component="strong" key={key} sx={{fontWeight: 600, color: 'text.primary'}}>
          {match[2] ?? match[3]}
        </Box>
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <Box
          component="code"
          key={key}
          sx={{
            px: 0.75,
            py: 0.25,
            borderRadius: 1,
            bgcolor: 'action.selected',
            color: 'text.primary',
            fontSize: '0.875em',
          }}
        >
          {match[4]}
        </Box>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <Box component="del" key={key} sx={{opacity: 0.75}}>
          {match[5]}
        </Box>
      );
    } else if (match[6] !== undefined && match[7] !== undefined) {
      nodes.push(
        <Link
          key={key}
          href={safeHref(match[7], REPO_URL)}
          target="_blank"
          rel="noopener noreferrer"
          underline="always"
          sx={{overflowWrap: 'anywhere'}}
        >
          {match[6]}
        </Link>
      );
    } else if (match[8] !== undefined || match[9] !== undefined) {
      nodes.push(
        <Box component="em" key={key}>
          {match[8] ?? match[9]}
        </Box>
      );
    } else if (match[10] !== undefined) {
      const cleaned = match[10].replace(/[.,;:!?]+$/, '');
      const trailing = match[10].slice(cleaned.length);
      nodes.push(
        <Link
          key={key}
          href={safeHref(cleaned, REPO_URL)}
          target="_blank"
          rel="noopener noreferrer"
          underline="always"
          sx={{wordBreak: 'break-all'}}
        >
          {cleaned}
        </Link>
      );
      if (trailing) nodes.push(trailing);
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function MarkdownBody({content}: {content: string}) {
  const blocks = useMemo(() => {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim();
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        elements.push(
          <Box
            component="pre"
            key={`code-${i}`}
            aria-label={lang ? `${lang} code block` : 'Code block'}
            sx={{
              overflowX: 'auto',
              borderRadius: 1,
              bgcolor: 'background.default',
              p: 2,
              m: 0,
              fontSize: 13,
              lineHeight: 1.6,
              color: 'text.primary',
            }}
          >
            <code>{codeLines.join('\n')}</code>
          </Box>
        );
        continue;
      }

      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        elements.push(<Divider key={`hr-${i}`} />);
        i++;
        continue;
      }

      const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        elements.push(
          <Typography
            key={`h-${i}`}
            variant={level === 1 ? 'h6' : 'subtitle1'}
            component="h3"
            sx={{fontWeight: 500, pt: 1, color: 'text.primary'}}
          >
            {renderInlineMarkdown(text, `h-${i}`)}
          </Typography>
        );
        i++;
        continue;
      }

      if (trimmed.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        elements.push(
          <Box
            component="blockquote"
            key={`q-${i}`}
            sx={{
              m: 0,
              pl: 2,
              py: 0.75,
              borderLeft: 3,
              borderColor: 'divider',
              color: 'text.secondary',
            }}
          >
            <Stack spacing={0.75}>
              {quoteLines.map((ql, idx) => (
                <Typography key={`ql-${idx}`} variant="body2" sx={{lineHeight: 1.6}}>
                  {renderInlineMarkdown(ql, `q-${i}-${idx}`)}
                </Typography>
              ))}
            </Stack>
          </Box>
        );
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
          i++;
        }
        elements.push(
          <Box
            component="ul"
            key={`ul-${i}`}
            sx={{m: 0, pl: 3, color: 'text.secondary', typography: 'body2'}}
          >
            {items.map((item, idx) => (
              <Box component="li" key={`li-${idx}`} sx={{mb: 0.75, lineHeight: 1.6, overflowWrap: 'anywhere'}}>
                {renderInlineMarkdown(item, `ul-${i}-${idx}`)}
              </Box>
            ))}
          </Box>
        );
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        elements.push(
          <Box
            component="ol"
            key={`ol-${i}`}
            sx={{m: 0, pl: 3, color: 'text.secondary', typography: 'body2'}}
          >
            {items.map((item, idx) => (
              <Box component="li" key={`oli-${idx}`} sx={{mb: 0.75, lineHeight: 1.6, overflowWrap: 'anywhere'}}>
                {renderInlineMarkdown(item, `ol-${i}-${idx}`)}
              </Box>
            ))}
          </Box>
        );
        continue;
      }

      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('>') &&
        !/^(#{1,4})\s+/.test(lines[i].trim()) &&
        !/^[-*+]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !/^([-*_])\1{2,}$/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      elements.push(
        <Typography
          key={`p-${i}`}
          variant="body2"
          color="text.secondary"
          sx={{lineHeight: 1.65, overflowWrap: 'anywhere'}}
        >
          {renderInlineMarkdown(paraLines.join(' '), `p-${i}`)}
        </Typography>
      );
    }

    return elements;
  }, [content]);

  return <Stack spacing={1.5}>{blocks}</Stack>;
}

function parseHash(): {screen: ScreenId; anchor: string | null} {
  const raw = window.location.hash.slice(1).toLowerCase();
  if (HOME_ANCHORS.has(raw)) {
    return {screen: 'home', anchor: raw};
  }
  if (DOCS_ANCHORS.has(raw)) {
    return {screen: 'docs', anchor: raw};
  }
  if (RELEASES_ANCHORS.has(raw)) {
    return {screen: 'releases', anchor: raw};
  }
  if (raw === 'details') {
    return {screen: 'requirements', anchor: null};
  }
  if ((SCREEN_IDS as readonly string[]).includes(raw)) {
    return {screen: raw as ScreenId, anchor: null};
  }
  return {screen: 'home', anchor: null};
}

export default function App() {
  const [route, setRoute] = useState<{screen: ScreenId; anchor: string | null}>(() =>
    typeof window === 'undefined' ? {screen: 'home', anchor: null} : parseHash()
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const [stuffFilter, setStuffFilter] = useState<StuffCategory>('all');

  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const stored = window.localStorage.getItem('rtlauncher-install-steps');
      return stored ? (JSON.parse(stored) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [copiedBuild, setCopiedBuild] = useState(false);

  const [releases, setReleases] = useState<GitHubRelease[] | null>(null);
  const [relLoading, setRelLoading] = useState(false);
  const [relError, setRelError] = useState(false);
  const [showAllReleases, setShowAllReleases] = useState(false);

  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [comPage, setComPage] = useState(1);
  const [comHasMore, setComHasMore] = useState(false);
  const [comLoading, setComLoading] = useState(false);
  const [comError, setComError] = useState(false);
  const [comQuery, setComQuery] = useState('');

  const headerRef = useRef<HTMLElement | null>(null);
  const relRequestedRef = useRef(false);
  const comRequestedRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);
  const prevScreenRef = useRef<ScreenId>(route.screen);

  const cancelSmoothScroll = useCallback(() => {
    if (scrollRafRef.current !== null) {
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const animatedScrollTo = useCallback(
    (targetY: number) => {
      cancelSmoothScroll();
      const clampedTarget = Math.max(
        0,
        Math.min(targetY, document.documentElement.scrollHeight - window.innerHeight)
      );
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (reduced) {
        window.scrollTo({top: clampedTarget, behavior: 'instant'});
        return;
      }
      const startY = window.scrollY;
      const distance = clampedTarget - startY;
      if (Math.abs(distance) < 2) return;

      const duration = Math.min(700, Math.max(320, Math.abs(distance) * 0.45));
      const startTime = performance.now();

      const easeStandard = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        window.scrollTo({top: startY + distance * easeStandard(progress), behavior: 'instant'});
        if (progress < 1) {
          scrollRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelSmoothScroll]
  );

  useEffect(() => {
    document.title = strings.site.title;
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('rtlauncher-install-steps', JSON.stringify(checkedSteps));
    } catch {
      // Ignore storage failures
    }
  }, [checkedSteps]);

  useEffect(() => {
    const onUserScrollIntent = () => cancelSmoothScroll();
    window.addEventListener('wheel', onUserScrollIntent, {passive: true});
    window.addEventListener('touchstart', onUserScrollIntent, {passive: true});
    return () => {
      window.removeEventListener('wheel', onUserScrollIntent);
      window.removeEventListener('touchstart', onUserScrollIntent);
      cancelSmoothScroll();
    };
  }, [cancelSmoothScroll]);

  const fetchReleases = useCallback(async () => {
    setRelLoading(true);
    setRelError(false);
    try {
      const res = await fetch(`${API_BASE}releases?per_page=20`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as GitHubRelease[];
      setReleases(Array.isArray(data) ? data : []);
    } catch {
      setRelError(true);
    } finally {
      setRelLoading(false);
    }
  }, []);

  const fetchCommits = useCallback(async (pageToLoad: number) => {
    setComLoading(true);
    setComError(false);
    try {
      const res = await fetch(`${API_BASE}commits?per_page=30&page=${pageToLoad}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as GitHubCommit[];
      const batch = Array.isArray(data) ? data : [];
      setCommits((prev) => (pageToLoad === 1 ? batch : [...prev, ...batch]));
      setComHasMore(batch.length >= 30);
      setComPage(pageToLoad + 1);
    } catch {
      setComError(true);
    } finally {
      setComLoading(false);
    }
  }, []);

  const applyRoute = useCallback(
    (next: {screen: ScreenId; anchor: string | null}) => {
      const switchedScreen = prevScreenRef.current !== next.screen;
      prevScreenRef.current = next.screen;
      setRoute(next);
      setMenuOpen(false);
      cancelSmoothScroll();

      if (next.anchor) {
        const scrollToTarget = () => {
          const el = document.getElementById(next.anchor!);
          if (!el) return;
          const headerOffset = (headerRef.current?.offsetHeight ?? 64) + 12;
          const targetY = el.getBoundingClientRect().top + window.scrollY - headerOffset;
          animatedScrollTo(targetY);
        };
        if (switchedScreen) {
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(scrollToTarget);
          });
        } else {
          window.requestAnimationFrame(scrollToTarget);
        }
      } else if (!switchedScreen) {
        animatedScrollTo(0);
      } else {
        window.scrollTo({top: 0, behavior: 'instant'});
      }
    },
    [cancelSmoothScroll, animatedScrollTo]
  );

  useEffect(() => {
    const onHash = () => applyRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    if (route.anchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(route.anchor!)?.scrollIntoView({behavior: 'instant', block: 'start'});
      });
    }
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyRoute]);

  useEffect(() => {
    if (route.screen === 'releases') {
      if (!relRequestedRef.current) {
        relRequestedRef.current = true;
        void fetchReleases();
      }
      if (!comRequestedRef.current) {
        comRequestedRef.current = true;
        void fetchCommits(1);
      }
    }
  }, [route.screen, fetchReleases, fetchCommits]);

  const navigate = (hash: string) => (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      applyRoute(parseHash());
    }
  };

  const filteredStuff = useMemo(() => {
    const items = strings.stuff.items.map((item) => ({
      ...item,
      meta: STUFF_META[item.id] ?? {category: 'play' as const, IconComponent: SmartphoneIcon},
    }));
    if (stuffFilter === 'all') return items;
    return items.filter((item) => item.meta.category === stuffFilter);
  }, [stuffFilter]);

  const filteredCommits = useMemo(() => {
    const q = comQuery.trim().toLowerCase();
    if (!q) return commits;
    return commits.filter((c) => {
      const msg = c.commit.message.split('\n')[0].toLowerCase();
      return (
        msg.includes(q) ||
        c.sha.toLowerCase().includes(q) ||
        c.commit.author.name.toLowerCase().includes(q)
      );
    });
  }, [commits, comQuery]);

  const completedInstallCount = useMemo(
    () => strings.install.steps.filter((s) => checkedSteps[s.id]).length,
    [checkedSteps]
  );

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({...prev, [id]: !prev[id]}));
  };

  const copyBuildCommand = async () => {
    try {
      await navigator.clipboard.writeText(strings.build.command);
      setCopiedBuild(true);
      window.setTimeout(() => setCopiedBuild(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default'}}>
        {/* Vanilla Material UI AppBar */}
        <AppBar ref={headerRef} position="sticky" color="default" enableColorOnDark>
          <Container maxWidth="lg" sx={{px: {xs: 2, sm: 3}}}>
            <Toolbar disableGutters sx={{minHeight: 64, justifyContent: 'space-between', gap: 2}}>
              <Link
                href="#home"
                onClick={navigate('#home')}
                aria-label={strings.site.brandName}
                sx={{display: 'inline-flex', alignItems: 'center', flexShrink: 0}}
              >
                <BrandIcon height={32} />
              </Link>

              <Tabs
                value={route.screen}
                onChange={(_, value: ScreenId) => {
                  const target = `#${value}`;
                  if (window.location.hash !== target) {
                    window.location.hash = target;
                  } else {
                    applyRoute(parseHash());
                  }
                }}
                aria-label={strings.header.navAriaLabel}
                sx={{
                  display: {xs: 'none', md: 'flex'},
                  minHeight: 64,
                  '& .MuiTab-root': {minHeight: 64},
                }}
              >
                {TOP_NAV.map((item) => (
                  <Tab
                    key={item.id}
                    value={item.id}
                    label={item.label}
                    component="a"
                    href={`#${item.id}`}
                    onClick={navigate(`#${item.id}`)}
                  />
                ))}
              </Tabs>

              <Stack direction="row" spacing={1} sx={{alignItems: 'center', flexShrink: 0}}>
                <Button variant="contained" href="#releases" onClick={navigate('#releases')}>
                  {strings.header.downloadButton}
                </Button>
                <IconButton
                  color="inherit"
                  onClick={() => setMenuOpen(true)}
                  aria-label={strings.header.openMenuAria}
                  sx={{display: {xs: 'inline-flex', md: 'none'}}}
                >
                  <MenuIcon />
                </IconButton>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Vanilla Material UI Drawer */}
        <Drawer
          anchor="right"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          sx={{display: {xs: 'block', md: 'none'}}}
          slotProps={{paper: {sx: {width: 260}}}}
        >
          <Toolbar sx={{justifyContent: 'space-between'}}>
            <Stack direction="row" spacing={1.25} sx={{alignItems: 'center'}}>
              <BrandIcon height={24} />
              <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                {strings.site.brandName}
              </Typography>
            </Stack>
            <IconButton onClick={() => setMenuOpen(false)} aria-label={strings.header.closeMenuAria}>
              <CloseIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <List aria-label={strings.header.mobileNavAriaLabel}>
            {MOBILE_NAV.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  component="a"
                  href={item.hash}
                  onClick={navigate(item.hash)}
                  selected={!route.anchor && route.screen === item.id}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Drawer>

        {/* Main Content */}
        <Box component="main" sx={{flex: 1}}>
          {/* ================= HOME SCREEN ================= */}
          {route.screen === 'home' && (
            <Box>
              <Container component="section" id="home" maxWidth="lg" sx={{pt: {xs: 5, sm: 7}, pb: {xs: 6, sm: 8}}}>
                <Box sx={{maxWidth: 760}}>
                  <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                    {strings.home.eyebrow}
                  </Typography>
                  <Typography
                    variant="h2"
                    component="h1"
                    sx={{
                      fontWeight: 500,
                      fontSize: {xs: '2.15rem', sm: '3rem', md: '3.5rem'},
                      lineHeight: 1.12,
                      textWrap: 'balance',
                    }}
                  >
                    {strings.home.headline}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{mt: 2.5, fontSize: '1.05rem', lineHeight: 1.65, maxWidth: '60ch'}}
                  >
                    {strings.home.subtitle}
                  </Typography>

                  <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 4, flexWrap: 'wrap'}}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<DownloadIcon />}
                      href="#releases"
                      onClick={navigate('#releases')}
                    >
                      {strings.home.primaryCta}
                    </Button>
                    <Button
                      variant="contained"
                      color="secondary"
                      size="large"
                      startIcon={<CodeIcon />}
                      href={REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {strings.home.secondaryCta}
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      endIcon={<OpenInNewIcon fontSize="small" />}
                      href={ISSUES_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {strings.home.tertiaryCta}
                    </Button>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={1.5}
                    useFlexGap
                    sx={{mt: 4, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary'}}
                  >
                    <Typography variant="body2">{strings.home.onThisPageLabel}</Typography>
                    <Typography variant="body2" aria-hidden="true">·</Typography>
                    <Link href="#about" onClick={navigate('#about')} underline="hover" variant="body2">
                      {strings.home.aboutLink}
                    </Link>
                    <Typography variant="body2" aria-hidden="true">·</Typography>
                    <Link href="#stuff" onClick={navigate('#stuff')} underline="hover" variant="body2">
                      {strings.home.stuffLink}
                    </Link>
                  </Stack>
                </Box>

                <Divider sx={{mt: 5}} />
                <Grid container spacing={3} component="dl" sx={{my: 0, py: 3}}>
                  {strings.home.quickSpecs.map((spec) => (
                    <Grid key={spec.label} size={{xs: 6, sm: 4, lg: 2.4}}>
                      <Typography variant="caption" component="dt" color="text.secondary" sx={{display: 'block'}}>
                        {spec.label}
                      </Typography>
                      <Typography variant="subtitle1" component="dd" sx={{m: 0, mt: 0.5, fontWeight: 500}}>
                        {spec.value}
                      </Typography>
                    </Grid>
                  ))}
                </Grid>
                <Divider />
              </Container>

              {/* #about Section */}
              <Container
                component="section"
                id="about"
                maxWidth="lg"
                sx={{py: {xs: 6, sm: 10}, scrollMarginTop: 80}}
              >
                <Box sx={{maxWidth: 720}}>
                  <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                    {strings.about.eyebrow}
                  </Typography>
                  <Typography variant="h4" component="h2" sx={{fontWeight: 500, textWrap: 'balance'}}>
                    {strings.about.headline}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{mt: 2, lineHeight: 1.65}}>
                    {strings.about.paragraph1}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{mt: 2, lineHeight: 1.65}}>
                    <Link
                      href={strings.links.rtLauncherUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2Brand}
                    </Link>
                    {strings.about.paragraph2AfterBrand}
                    <Link
                      href={strings.links.maintainerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2Maintainer}
                    </Link>
                    {strings.about.paragraph2AfterMaintainer}
                    <Link
                      href={strings.links.starlingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2Starling}
                    </Link>
                    {strings.about.paragraph2Middle}
                    <Link
                      href={strings.links.horizonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2Horizon}
                    </Link>
                    {strings.about.paragraph2Suffix}
                  </Typography>

                  <Divider sx={{my: 3}} />
                  <Grid container spacing={2}>
                    <Grid size={{xs: 12, sm: 6}}>
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                        {strings.about.stat1Label}
                      </Typography>
                      <Typography variant="body2" sx={{mt: 0.5, fontWeight: 500}}>
                        {strings.about.stat1Value}
                      </Typography>
                    </Grid>
                    <Grid size={{xs: 12, sm: 6}}>
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                        {strings.about.stat2Label}
                      </Typography>
                      <Typography variant="body2" sx={{mt: 0.5, fontWeight: 500}}>
                        {strings.about.stat2Value}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Container>

              {/* #stuff Section */}
              <Divider />
              <Container
                component="section"
                id="stuff"
                maxWidth="lg"
                sx={{py: {xs: 6, sm: 10}, scrollMarginTop: 80}}
              >
                <Stack
                  direction={{xs: 'column', sm: 'row'}}
                  spacing={3}
                  sx={{
                    mb: 5,
                    justifyContent: 'space-between',
                    alignItems: {xs: 'flex-start', sm: 'flex-end'},
                  }}
                >
                  <Box sx={{maxWidth: 560}}>
                    <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                      {strings.stuff.eyebrow}
                    </Typography>
                    <Typography variant="h4" component="h2" sx={{fontWeight: 500, textWrap: 'balance'}}>
                      {strings.stuff.headline}
                    </Typography>
                  </Box>

                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    color="primary"
                    value={stuffFilter}
                    aria-label={strings.stuff.filterAriaLabel}
                    onChange={(_, val: StuffCategory | null) => {
                      if (val) setStuffFilter(val);
                    }}
                  >
                    <ToggleButton value="all">{strings.stuff.filters.all}</ToggleButton>
                    <ToggleButton value="play">{strings.stuff.filters.play}</ToggleButton>
                    <ToggleButton value="controls">{strings.stuff.filters.controls}</ToggleButton>
                    <ToggleButton value="visuals">{strings.stuff.filters.visuals}</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>

                <Box sx={{mx: {xs: -2, sm: 0}, bgcolor: 'background.default'}}>
                  <Grid container spacing={{xs: 0.375, sm: 2}}>
                    {filteredStuff.map((item) => {
                      const ItemIcon = item.meta.IconComponent;
                      return (
                        <Grid key={item.id} size={{xs: 12, md: 6, lg: 4}}>
                          <Card
                            elevation={1}
                            sx={{
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              borderRadius: {xs: 0, sm: 1},
                            }}
                          >
                            <CardContent sx={{p: 3, flex: 1}}>
                              <Stack direction="row" sx={{mb: 1, justifyContent: 'space-between', alignItems: 'center'}}>
                                <Typography variant="caption" color="text.secondary">
                                  {item.categoryLabel}
                                </Typography>
                                <ItemIcon color="primary" fontSize="small" />
                              </Stack>
                              <Typography variant="h6" component="h3" gutterBottom>
                                {item.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                                {item.description}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              </Container>

              {/* Explore Strip */}
              <Container component="section" maxWidth="lg" sx={{pt: 2, pb: 10}}>
                <Paper
                  elevation={2}
                  sx={{
                    mx: {xs: -2, sm: 0},
                    borderRadius: {xs: 0, sm: 1},
                    px: {xs: 2.5, sm: 5},
                    py: {xs: 4, sm: 5},
                  }}
                >
                  <Stack
                    direction={{xs: 'column', md: 'row'}}
                    spacing={3}
                    sx={{
                      alignItems: {xs: 'flex-start', md: 'center'},
                      justifyContent: 'space-between',
                    }}
                  >
                    <Box sx={{maxWidth: 580}}>
                      <Typography variant="h5" component="h2" sx={{fontWeight: 500}}>
                        {strings.explore.headline}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                        {strings.explore.description}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1.5} useFlexGap sx={{flexWrap: 'wrap', flexShrink: 0}}>
                      <Button
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        href="#docs"
                        onClick={navigate('#docs')}
                      >
                        {strings.explore.primaryCta}
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<NewReleasesIcon />}
                        href="#releases"
                        onClick={navigate('#releases')}
                      >
                        {strings.explore.secondaryCta}
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>

                {/* Border-only Explore Cards */}
                <Grid container spacing={2} sx={{mt: 2}}>
                  {strings.explore.cards.map((link) => (
                    <Grid key={link.hash} size={{xs: 12, sm: 4}}>
                      <Card variant="outlined" sx={{height: '100%', bgcolor: 'transparent'}}>
                        <CardActionArea
                          component="a"
                          href={link.hash}
                          onClick={navigate(link.hash)}
                          sx={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}
                        >
                          <CardContent
                            sx={{
                              p: 3,
                              flex: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: 2,
                            }}
                          >
                            <Box>
                              <Typography variant="h6" component="h3" gutterBottom>
                                {link.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                                {link.description}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={0.5} sx={{alignItems: 'center', color: 'primary.main'}}>
                              <Typography variant="button" sx={{textTransform: 'none'}}>
                                {strings.explore.openLink}
                              </Typography>
                              <ArrowForwardIcon fontSize="small" />
                            </Stack>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Container>
            </Box>
          )}

          {/* ================= DOCS SCREEN ================= */}
          {route.screen === 'docs' && (
            <Container maxWidth="md" sx={{py: {xs: 6, sm: 8}}}>
              <Box component="header" sx={{pb: 5}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.docs.eyebrow}
                </Typography>
                <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                  {strings.docs.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, maxWidth: '60ch', lineHeight: 1.6}}>
                  {strings.docs.subtitle}
                </Typography>

                <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 3, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary'}}>
                  <Typography variant="body2">{strings.docs.onThisPageLabel}</Typography>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#guides" onClick={navigate('#guides')} underline="hover" variant="body2">
                    Guides
                  </Link>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#install" onClick={navigate('#install')} underline="hover" variant="body2">
                    {strings.docs.installLink}
                  </Link>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#build" onClick={navigate('#build')} underline="hover" variant="body2">
                    {strings.docs.buildLink}
                  </Link>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#help" onClick={navigate('#help')} underline="hover" variant="body2">
                    {strings.docs.faqLink}
                  </Link>
                </Stack>
              </Box>

              <Divider />

              {/* Guides */}
              <Box component="section" id="guides" sx={{py: {xs: 4, sm: 6}, scrollMarginTop: 80}}>
                {strings.docs.guides.map((guide, guideIndex) => (
                  <Accordion
                    key={guide.id}
                    id={guide.id}
                    defaultExpanded={guideIndex === 0 || route.anchor === guide.id}
                    disableGutters
                    elevation={0}
                    square
                    sx={{bgcolor: 'transparent', scrollMarginTop: 80}}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{px: 0, py: 1}}>
                      <Box sx={{pr: 2}}>
                        <Typography variant="h6" component="h2">
                          {guide.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
                          {guide.summary}
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{px: 0, pt: 0, pb: 3}}>
                      <Box component="ol" sx={{m: 0, pl: 3, color: 'text.secondary'}}>
                        {guide.steps.map((step, idx) => (
                          <Box
                            component="li"
                            key={idx}
                            sx={{mb: 1.25, typography: 'body2', lineHeight: 1.65, overflowWrap: 'anywhere'}}
                          >
                            {step}
                          </Box>
                        ))}
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>

              <Divider />

              {/* Installation */}
              <Box component="section" id="install" sx={{py: {xs: 5, sm: 7}, scrollMarginTop: 80}}>
                <Stack
                  direction={{xs: 'column', sm: 'row'}}
                  spacing={2}
                  sx={{
                    mb: 3,
                    justifyContent: 'space-between',
                    alignItems: {xs: 'flex-start', sm: 'flex-end'},
                  }}
                >
                  <Box>
                    <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                      {strings.install.eyebrow}
                    </Typography>
                    <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                      {strings.install.headline}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{mt: 1, maxWidth: '58ch'}}>
                      {strings.install.subtitle}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} sx={{alignItems: 'center', color: 'text.secondary', flexShrink: 0}}>
                    <Typography variant="body2" sx={{fontVariantNumeric: 'tabular-nums'}}>
                      {completedInstallCount} {strings.install.progressMiddle}{' '}
                      {strings.install.steps.length} {strings.install.progressSuffix}
                    </Typography>
                    {completedInstallCount > 0 && (
                      <Button size="small" onClick={() => setCheckedSteps({})}>
                        {strings.install.resetButton}
                      </Button>
                    )}
                  </Stack>
                </Stack>

                <List disablePadding>
                  {strings.install.steps.map((step, index) => {
                    const done = Boolean(checkedSteps[step.id]);
                    return (
                      <React.Fragment key={step.id}>
                        {index > 0 && <Divider />}
                        <ListItem disablePadding>
                          <ListItemButton onClick={() => toggleStep(step.id)} sx={{px: 0, py: 2}}>
                            <ListItemIcon sx={{minWidth: 44}}>
                              <Checkbox edge="start" checked={done} tabIndex={-1} disableRipple />
                            </ListItemIcon>
                            <ListItemText
                              primary={`${index + 1}. ${step.title}`}
                              secondary={step.detail}
                              slotProps={{
                                primary: {
                                  variant: 'subtitle1',
                                  sx: {
                                    fontWeight: 500,
                                    textDecoration: done ? 'line-through' : 'none',
                                    color: done ? 'text.secondary' : 'text.primary',
                                  },
                                },
                              }}
                            />
                          </ListItemButton>
                        </ListItem>
                      </React.Fragment>
                    );
                  })}
                </List>

                <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 4, flexWrap: 'wrap'}}>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    href="#releases"
                    onClick={navigate('#releases')}
                  >
                    {strings.install.primaryCta}
                  </Button>
                  <Button variant="outlined" href="#requirements" onClick={navigate('#requirements')}>
                    {strings.install.secondaryCta}
                  </Button>
                </Stack>
              </Box>

              <Divider />

              {/* Build from source */}
              <Box component="section" id="build" sx={{py: {xs: 5, sm: 7}, scrollMarginTop: 80}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.build.eyebrow}
                </Typography>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.build.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, maxWidth: '64ch', lineHeight: 1.6}}>
                  {strings.build.subtitlePrefix}
                  <Box component="code" sx={{fontSize: '0.9em', color: 'text.primary'}}>
                    {strings.build.subtitleCode}
                  </Box>
                  {strings.build.subtitleSuffix}
                </Typography>

                <Box
                  sx={{
                    mt: 4,
                    mx: {xs: -2, sm: 0},
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    bgcolor: 'background.default',
                  }}
                >
                  <Paper
                    elevation={1}
                    square
                    sx={{
                      px: 2.5,
                      py: 1.25,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                      borderTopLeftRadius: {xs: 0, sm: 4},
                      borderTopRightRadius: {xs: 0, sm: 4},
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {strings.build.cardLabel}
                    </Typography>
                    <Button
                      size="small"
                      startIcon={copiedBuild ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
                      onClick={copyBuildCommand}
                    >
                      {copiedBuild ? strings.build.copiedButton : strings.build.copyButton}
                    </Button>
                  </Paper>
                  <Paper
                    elevation={1}
                    square
                    sx={{
                      borderBottomLeftRadius: {xs: 0, sm: 4},
                      borderBottomRightRadius: {xs: 0, sm: 4},
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      component="pre"
                      sx={{m: 0, p: 3, overflowX: 'auto', fontSize: 14, lineHeight: 1.7, color: 'text.primary'}}
                    >
                      <code>{strings.build.command}</code>
                    </Box>
                  </Paper>
                </Box>

                <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 4, flexWrap: 'wrap'}}>
                  <Button
                    variant="contained"
                    startIcon={<CodeIcon />}
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {strings.build.primaryCta}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CommitIcon />}
                    href="#commits"
                    onClick={navigate('#commits')}
                  >
                    {strings.build.secondaryCta}
                  </Button>
                </Stack>
              </Box>

              <Divider />

              {/* FAQ */}
              <Box component="section" id="help" sx={{pt: {xs: 5, sm: 7}, pb: 2, scrollMarginTop: 80}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.help.eyebrow}
                </Typography>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.help.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1, mb: 3, maxWidth: '58ch'}}>
                  {strings.help.subtitle}
                </Typography>

                {strings.help.items.map((item) => (
                  <Accordion
                    key={item.question}
                    disableGutters
                    elevation={0}
                    square
                    sx={{bgcolor: 'transparent'}}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{px: 0, py: 0.5}}>
                      <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                        {item.question}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{px: 0, pt: 0, pb: 2.5}}>
                      <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.65, maxWidth: '65ch'}}>
                        {item.answer}
                      </Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}

                <Box sx={{mt: 4}}>
                  <Button
                    variant="outlined"
                    endIcon={<OpenInNewIcon fontSize="small" />}
                    href={ISSUES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {strings.help.cta}
                  </Button>
                </Box>
              </Box>
            </Container>
          )}

          {/* ================= REQUIREMENTS SCREEN ================= */}
          {route.screen === 'requirements' && (
            <Container component="section" maxWidth="md" sx={{py: {xs: 6, sm: 8}}}>
              <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                {strings.details.eyebrow}
              </Typography>
              <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                {strings.details.headline}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, maxWidth: '58ch'}}>
                {strings.details.subtitle}
              </Typography>

              <TableContainer sx={{mt: 4}}>
                <Table>
                  <TableBody>
                    {strings.details.specs.map((row) => (
                      <TableRow key={row.term}>
                        <TableCell component="th" scope="row" sx={{pl: 0, color: 'text.secondary', typography: 'body1'}}>
                          {row.term}
                        </TableCell>
                        <TableCell align="right" sx={{pr: 0, fontWeight: 500, fontVariantNumeric: 'tabular-nums', typography: 'body1'}}>
                          {row.value}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{mt: 6}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.credits.eyebrow}
                </Typography>
                <Typography variant="h5" component="h2" sx={{fontWeight: 500}}>
                  {strings.credits.headline}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1, maxWidth: '62ch'}}>
                  {strings.credits.subtitle}
                </Typography>

                <List sx={{mt: 2}} disablePadding>
                  {strings.credits.items.map((credit, idx) => (
                    <React.Fragment key={credit.name}>
                      {idx > 0 && <Divider />}
                      <ListItem disablePadding>
                        <ListItemButton
                          component="a"
                          href={safeHref(credit.url, REPO_URL)}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{px: 0, py: 2, alignItems: 'flex-start'}}
                        >
                          <ListItemText
                            primary={credit.name}
                            secondary={
                              <>
                                <Typography variant="caption" component="span" color="text.secondary" sx={{display: 'block'}}>
                                  {credit.role} · {credit.author}
                                </Typography>
                                <Typography variant="body2" component="span" color="text.secondary" sx={{display: 'block', mt: 0.5}}>
                                  {credit.note}
                                </Typography>
                              </>
                            }
                            slotProps={{primary: {variant: 'subtitle1', sx: {fontWeight: 500}}}}
                          />
                          <OpenInNewIcon fontSize="small" sx={{ml: 2, mt: 0.75, color: 'text.secondary'}} />
                        </ListItemButton>
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              </Box>

              <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 4, flexWrap: 'wrap'}}>
                <Button variant="contained" startIcon={<CodeIcon />} href="#build" onClick={navigate('#build')}>
                  {strings.details.primaryCta}
                </Button>
                <Button variant="outlined" startIcon={<HelpIcon />} href="#help" onClick={navigate('#help')}>
                  {strings.details.secondaryCta}
                </Button>
              </Stack>
            </Container>
          )}

          {/* ================= MERGED RELEASES & COMMITS SCREEN ================= */}
          {route.screen === 'releases' && (
            <Container maxWidth="md" sx={{py: {xs: 6, sm: 8}}}>
              <Box sx={{mb: 4}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.releases.eyebrow}
                </Typography>
                <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                  {strings.releases.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1}}>
                  {strings.releases.subtitle}
                </Typography>

                <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 3, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary'}}>
                  <Typography variant="body2">{strings.releases.onThisPageLabel}</Typography>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#releases" onClick={navigate('#releases')} underline="hover" variant="body2">
                    {strings.releases.releasesLink}
                  </Link>
                  <Typography variant="body2" aria-hidden="true">·</Typography>
                  <Link href="#commits" onClick={navigate('#commits')} underline="hover" variant="body2">
                    {strings.releases.commitsLink}
                  </Link>
                </Stack>
              </Box>

              <Box aria-live="polite">
                {relLoading && (
                  <Paper
                    elevation={1}
                    sx={{
                      mx: {xs: -2, sm: 0},
                      borderRadius: {xs: 0, sm: 1},
                      p: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <CircularProgress size={20} />
                    <Typography variant="body2" color="text.secondary">
                      {strings.releases.loading}
                    </Typography>
                  </Paper>
                )}

                {!relLoading && relError && (
                  <Alert
                    severity="error"
                    sx={{mx: {xs: -2, sm: 0}, borderRadius: {xs: 0, sm: 1}}}
                    action={
                      <Button color="inherit" size="small" onClick={() => void fetchReleases()}>
                        {strings.releases.retryButton}
                      </Button>
                    }
                  >
                    Could not load releases from GitHub. Try again later.
                  </Alert>
                )}

                {!relLoading && !relError && releases && releases.length === 0 && (
                  <Paper elevation={1} sx={{mx: {xs: -2, sm: 0}, borderRadius: {xs: 0, sm: 1}, p: 3}}>
                    <Typography variant="body2" color="text.secondary">
                      {strings.releases.empty}
                    </Typography>
                  </Paper>
                )}

                {!relLoading &&
                  !relError &&
                  releases &&
                  releases.length > 0 &&
                  (() => {
                    const latest = releases[0];
                    const older = releases.slice(1);
                    const latestDateStr = latest.published_at || latest.created_at;

                    const renderAssets = (rel: GitHubRelease) =>
                      rel.assets.length > 0 ? (
                        <Box sx={{pt: 2.5}}>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1.5}}>
                            {strings.releases.downloadsLabel}
                          </Typography>
                          <Stack direction="row" spacing={1.25} useFlexGap sx={{flexWrap: 'wrap'}}>
                            {rel.assets.map((asset) => (
                              <Button
                                key={asset.id}
                                variant="contained"
                                href={safeHref(asset.browser_download_url, RELEASES_URL)}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<DownloadIcon color="primary" />}
                                sx={{
                                  textTransform: 'none',
                                  bgcolor: 'background.paper',
                                  backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05))',
                                  color: 'primary.main',
                                  '&:hover': {
                                    bgcolor: 'background.paper',
                                    backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.09))',
                                  },
                                }}
                              >
                                <Box component="span" sx={{fontWeight: 500, mr: 1}}>
                                  {asset.name}
                                </Box>
                                <Typography
                                  variant="caption"
                                  component="span"
                                  color="text.secondary"
                                  sx={{fontVariantNumeric: 'tabular-nums'}}
                                >
                                  {(asset.size / 1048576).toFixed(1)} MB · {asset.download_count.toLocaleString()}
                                </Typography>
                              </Button>
                            ))}
                          </Stack>
                        </Box>
                      ) : null;

                    return (
                      <>
                        <Box component="article">
                          <Paper
                            elevation={1}
                            sx={{
                              mx: {xs: -2, sm: 0},
                              borderRadius: {xs: 0, sm: 1},
                              p: {xs: 2.5, sm: 3},
                            }}
                          >
                            <Typography variant="overline" color="primary" sx={{display: 'block'}}>
                              {strings.releases.latestLabel}
                            </Typography>
                            <Typography variant="h5" component="h2" sx={{fontWeight: 500, overflowWrap: 'anywhere'}}>
                              {latest.name || latest.tag_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, fontVariantNumeric: 'tabular-nums'}}>
                              <Box component="code">{latest.tag_name}</Box>
                              {' · '}
                              <span title={formatDate(latestDateStr)}>{formatRelativeTime(latestDateStr)}</span>
                              {latest.prerelease ? ` · ${strings.releases.prereleaseLabel}` : ''}
                            </Typography>

                            {latest.body && latest.body.trim().length > 0 && (
                              <Box sx={{mt: 2.5}}>
                                <MarkdownBody content={latest.body} />
                              </Box>
                            )}
                          </Paper>

                          {renderAssets(latest)}
                        </Box>

                        {older.length > 0 && (
                          <Box sx={{mt: 3}}>
                            <Collapse in={showAllReleases} unmountOnExit>
                              <Stack spacing={0.25} sx={{mx: {xs: -2, sm: 0}, mb: 2, bgcolor: 'background.default'}}>
                                {older.map((rel) => {
                                  const relDateStr = rel.published_at || rel.created_at;
                                  return (
                                    <Accordion key={rel.id} disableGutters elevation={1} square={false}>
                                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Stack direction="row" spacing={1.25} useFlexGap sx={{alignItems: 'baseline', flexWrap: 'wrap'}}>
                                          <Typography variant="subtitle2" component="h2">
                                            {rel.name || rel.tag_name}
                                          </Typography>
                                          <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                                            <Box component="code">{rel.tag_name}</Box>
                                            {' · '}
                                            <span title={formatDate(relDateStr)}>{formatRelativeTime(relDateStr)}</span>
                                            {rel.prerelease ? ` · ${strings.releases.prereleaseLabel}` : ''}
                                          </Typography>
                                        </Stack>
                                      </AccordionSummary>
                                      <AccordionDetails sx={{pt: 0}}>
                                        {rel.body && rel.body.trim().length > 0 && (
                                          <MarkdownBody content={rel.body} />
                                        )}
                                        {rel.assets.length > 0 && (
                                          <Box sx={{mx: -2, mt: 2, px: 2, pt: 0.5, pb: 1, bgcolor: 'background.default'}}>
                                            {renderAssets(rel)}
                                          </Box>
                                        )}
                                      </AccordionDetails>
                                    </Accordion>
                                  );
                                })}
                              </Stack>
                            </Collapse>

                            <Button
                              variant="outlined"
                              onClick={() => setShowAllReleases((s) => !s)}
                              aria-expanded={showAllReleases}
                              endIcon={
                                <ExpandMoreIcon
                                  sx={{
                                    transform: showAllReleases ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: 'transform 150ms',
                                  }}
                                />
                              }
                            >
                              {showAllReleases ? 'Show less' : 'Show more'}
                            </Button>
                          </Box>
                        )}
                      </>
                    );
                  })()}
              </Box>

              {/* Commits section merged under Releases */}
              <Divider sx={{mt: 8, mb: 6}} />
              <Box component="section" id="commits" sx={{scrollMarginTop: 80}}>
                <Typography variant="overline" color="primary" gutterBottom sx={{display: 'block'}}>
                  {strings.commits.eyebrow}
                </Typography>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.commits.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1}}>
                  {strings.commits.subtitle}
                </Typography>

                <TextField
                  fullWidth
                  type="search"
                  size="small"
                  value={comQuery}
                  onChange={(e) => setComQuery(e.target.value)}
                  placeholder={strings.commits.searchPlaceholder}
                  sx={{mt: 3}}
                  slotProps={{
                    htmlInput: {'aria-label': strings.commits.searchAriaLabel},
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Stack
                  aria-live="polite"
                  spacing={0.25}
                  sx={{mt: 3, mx: {xs: -2, sm: 0}, bgcolor: 'background.default'}}
                >
                  {filteredCommits.map((c) => {
                    const title = c.commit.message.split('\n')[0];
                    return (
                      <Paper
                        key={c.sha}
                        elevation={1}
                        square
                        sx={{px: {xs: 2, sm: 3}, py: 2}}
                      >
                        <Typography variant="body2" sx={{fontWeight: 500, overflowWrap: 'anywhere'}}>
                          {title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                          <Box component="code">{c.sha.slice(0, 7)}</Box>
                          {' · '}
                          {c.commit.author.name}
                          {' · '}
                          {formatDate(c.commit.author.date)}
                        </Typography>
                      </Paper>
                    );
                  })}

                  {!comLoading && !comError && commits.length > 0 && filteredCommits.length === 0 && (
                    <Paper elevation={1} square sx={{p: 3}}>
                      <Typography variant="body2" color="text.secondary">
                        {strings.commits.emptySearchPrefix}
                        {comQuery.trim()}
                        {strings.commits.emptySearchSuffix}
                      </Typography>
                    </Paper>
                  )}

                  {comLoading && (
                    <Paper elevation={1} square sx={{p: 3, display: 'flex', alignItems: 'center', gap: 2}}>
                      <CircularProgress size={18} />
                      <Typography variant="body2" color="text.secondary">
                        {strings.commits.loading}
                      </Typography>
                    </Paper>
                  )}

                  {comError && (
                    <Alert severity="error" sx={{borderRadius: 0}}>
                      Could not load commits from GitHub. Try again later.
                    </Alert>
                  )}
                </Stack>

                {(comHasMore || comError) && (
                  <Box sx={{mt: 3}}>
                    <Button
                      variant="outlined"
                      disabled={comLoading}
                      onClick={() => void fetchCommits(comPage)}
                    >
                      {comError ? strings.commits.retryButton : strings.commits.loadMoreButton}
                    </Button>
                  </Box>
                )}
              </Box>
            </Container>
          )}
        </Box>

        {/* Compact Footer */}
        <Box component="footer" sx={{mt: 4}}>
          <Divider />
          <Container maxWidth="lg" sx={{py: 3.5}}>
            <Stack spacing={2}>
              <Stack
                direction={{xs: 'column', md: 'row'}}
                spacing={2}
                sx={{
                  justifyContent: 'space-between',
                  alignItems: {xs: 'flex-start', md: 'center'},
                }}
              >
                <Link
                  href="#home"
                  onClick={navigate('#home')}
                  underline="none"
                  color="text.primary"
                  sx={{display: 'inline-flex', alignItems: 'center', gap: 1.25}}
                >
                  <BrandIcon height={24} />
                  <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                    {strings.site.brandName}
                  </Typography>
                </Link>

                <Box
                  component="nav"
                  aria-label={strings.footer.navAriaLabel}
                  sx={{display: 'flex', flexDirection: 'row', gap: 2.5, flexWrap: 'wrap'}}
                >
                  {[
                    {hash: '#home', label: strings.footer.links.home},
                    {hash: '#docs', label: strings.footer.links.docs},
                    {hash: '#requirements', label: strings.footer.links.requirements},
                    {hash: '#releases', label: strings.footer.links.releases},
                  ].map((link) => (
                    <Link
                      key={link.hash}
                      href={link.hash}
                      onClick={navigate(link.hash)}
                      underline="always"
                      color="text.secondary"
                      variant="body2"
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                {strings.footer.disclaimer}
              </Typography>

              <Stack direction="row" spacing={1} sx={{justifyContent: 'center'}}>
                <IconButton
                  component="a"
                  href="https://instagram.com/ironyholic"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram @ironyholic"
                  title="Instagram (@ironyholic)"
                  color="inherit"
                >
                  <InstagramIcon fontSize="small" />
                </IconButton>
                <IconButton
                  component="a"
                  href="https://t.me/RealStarexx"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram @RealStarexx"
                  title="Telegram (@RealStarexx)"
                  color="inherit"
                >
                  <TelegramIcon fontSize="small" />
                </IconButton>
                <IconButton
                  component="a"
                  href="https://github.com/realstarexx"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub @realstarexx"
                  title="GitHub (@realstarexx)"
                  color="inherit"
                >
                  <GitHubIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

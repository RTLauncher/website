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
  Chip,
  CircularProgress,
  Collapse,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
  createTheme,
  useMediaQuery,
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
import ModsView from './ModsView.tsx';
import ToolsView from './ToolsView.tsx';
import strings from '../strings.json';

const PALETTE = {
  bg: '#111111',
  surface1: '#181818',
  surface2: '#1E1E1E',
  chipBg: '#242424',
  chipHover: '#303030',
  codeBg: '#151515',
  border: '#2A2A2A',
  borderStrong: '#3C3C3C',
  textPrimary: '#F1F1F1',
  textSecondary: '#A3A3A3',
  textDisabled: '#737373',
  accent: '#F0323E',
  accentHover: '#D42632',
  accentSoft: 'rgba(240, 50, 62, 0.14)',
  accentSoftHover: 'rgba(240, 50, 62, 0.22)',
} as const;

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: PALETTE.accent,
      light: '#F45B65',
      dark: PALETTE.accentHover,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: PALETTE.chipBg,
      light: PALETTE.chipHover,
      dark: PALETTE.surface1,
      contrastText: PALETTE.textPrimary,
    },
    error: {
      main: PALETTE.accent,
      light: '#F58A91',
      dark: PALETTE.accentHover,
      contrastText: '#FFFFFF',
    },
    background: {
      default: PALETTE.bg,
      paper: PALETTE.surface1,
    },
    text: {
      primary: PALETTE.textPrimary,
      secondary: PALETTE.textSecondary,
      disabled: PALETTE.textDisabled,
    },
    divider: PALETTE.border,
    action: {
      active: PALETTE.textSecondary,
      hover: 'rgba(255, 255, 255, 0.06)',
      selected: 'rgba(255, 255, 255, 0.1)',
      disabled: 'rgba(255, 255, 255, 0.35)',
      disabledBackground: 'rgba(255, 255, 255, 0.08)',
      focus: 'rgba(240, 50, 62, 0.24)',
    },
  },
  shape: {
    borderRadius: 4,
  },
  typography: {
    fontFamily: '"Roboto", sans-serif',
    button: {
      textTransform: 'uppercase',
      fontWeight: 500,
      letterSpacing: '0.0892857143em',
    },
    overline: {
      letterSpacing: '0.08em',
      fontWeight: 500,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PALETTE.bg,
          color: PALETTE.textPrimary,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: PALETTE.bg,
          backgroundImage: 'none',
          color: PALETTE.textPrimary,
          borderBottom: 'none',
          boxShadow:
            '0px 2px 4px -1px rgba(0, 0, 0, 0.46), 0px 4px 5px 0px rgba(0, 0, 0, 0.32), 0px 1px 10px 0px rgba(0, 0, 0, 0.28)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: PALETTE.surface2,
          backgroundImage: 'none',
          border: `1px solid ${PALETTE.border}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          backgroundColor: PALETTE.surface1,
          border: 'none',
          boxShadow:
            '0px 2px 1px -1px rgba(0, 0, 0, 0.44), 0px 1px 1px 0px rgba(0, 0, 0, 0.32), 0px 1px 3px 0px rgba(0, 0, 0, 0.28)',
        },
        elevation2: {
          backgroundColor: PALETTE.surface2,
          border: 'none',
          boxShadow:
            '0px 2px 4px -1px rgba(0, 0, 0, 0.48), 0px 4px 5px 0px rgba(0, 0, 0, 0.34), 0px 1px 10px 0px rgba(0, 0, 0, 0.3)',
        },
        outlined: {
          backgroundColor: 'transparent',
          borderColor: PALETTE.border,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 4,
        },
      },
      variants: [
        {
          props: {variant: 'outlined'},
          style: {
            backgroundColor: 'transparent',
            border: `1px solid ${PALETTE.border}`,
            boxShadow: 'none',
          },
        },
      ],
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 4,
          '&::before': {
            display: 'none',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          textTransform: 'uppercase',
          fontWeight: 500,
          letterSpacing: '0.0892857143em',
          transition:
            'background-color 200ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 200ms cubic-bezier(0.4, 0, 0.2, 1), border-color 200ms cubic-bezier(0.4, 0, 0.2, 1)',
        },
        contained: {
          border: 'none',
          boxShadow:
            '0px 3px 1px -2px rgba(0, 0, 0, 0.46), 0px 2px 2px 0px rgba(0, 0, 0, 0.34), 0px 1px 5px 0px rgba(0, 0, 0, 0.28)',
          '&:hover': {
            boxShadow:
              '0px 2px 4px -1px rgba(0, 0, 0, 0.5), 0px 4px 5px 0px rgba(0, 0, 0, 0.36), 0px 1px 10px 0px rgba(0, 0, 0, 0.3)',
          },
          '&:active': {
            boxShadow:
              '0px 5px 5px -3px rgba(0, 0, 0, 0.52), 0px 8px 10px 1px rgba(0, 0, 0, 0.36), 0px 3px 14px 2px rgba(0, 0, 0, 0.32)',
          },
        },
        outlined: {
          borderColor: PALETTE.borderStrong,
          color: PALETTE.textPrimary,
          backgroundColor: 'transparent',
          boxShadow: 'none',
          '&:hover': {
            borderColor: '#666666',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            boxShadow: 'none',
          },
        },
        text: {
          color: PALETTE.textPrimary,
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            boxShadow: 'none',
          },
        },
      },
      variants: [
        {
          props: {variant: 'contained', color: 'primary'},
          style: {
            backgroundColor: PALETTE.accent,
            color: '#FFFFFF',
            border: 'none',
            '&:hover': {
              backgroundColor: PALETTE.accentHover,
            },
          },
        },
        {
          props: {variant: 'contained', color: 'secondary'},
          style: {
            backgroundColor: PALETTE.chipBg,
            color: PALETTE.textPrimary,
            border: 'none',
            '&:hover': {
              backgroundColor: PALETTE.chipHover,
            },
          },
        },
      ],
    },
    MuiChip: {
      styleOverrides: {
        root: {
          border: 'none',
          borderRadius: 16,
          fontWeight: 500,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: PALETTE.accent,
          height: 2,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 500,
          letterSpacing: '0.0892857143em',
          color: PALETTE.textSecondary,
          '&.Mui-selected': {
            color: '#FFFFFF',
          },
          '&:hover': {
            color: PALETTE.textPrimary,
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          gap: 4,
        },
        grouped: {
          border: 'none',
          borderRadius: '4px !important',
          margin: 0,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          border: 'none',
          textTransform: 'uppercase',
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: PALETTE.textSecondary,
          backgroundColor: PALETTE.surface1,
          '&:hover': {
            backgroundColor: PALETTE.chipBg,
            color: PALETTE.textPrimary,
          },
          '&.Mui-selected': {
            color: '#FFFFFF',
            backgroundColor: PALETTE.chipHover,
            border: 'none',
            '&:hover': {
              backgroundColor: '#3A3A3A',
            },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: 'transparent',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.border,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.borderStrong,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.accent,
          },
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: '#E5E5E5',
          textDecorationColor: 'rgba(255, 255, 255, 0.35)',
          '&:hover': {
            color: '#FFFFFF',
            textDecorationColor: '#FFFFFF',
          },
        },
      },
      variants: [
        {
          props: {underline: 'always'},
          style: {
            color: PALETTE.accent,
            textDecorationColor: 'rgba(240, 50, 62, 0.65)',
            '&:hover': {
              color: '#F45B65',
              textDecorationColor: '#F45B65',
            },
          },
        },
        {
          props: {underline: 'hover'},
          style: {
            color: PALETTE.accent,
            textDecorationColor: 'rgba(240, 50, 62, 0.65)',
            '&:hover': {
              color: '#F45B65',
              textDecorationColor: '#F45B65',
            },
          },
        },
      ],
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: PALETTE.border,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: PALETTE.border,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
      variants: [
        {
          props: {variant: 'standard', severity: 'error'},
          style: {
            backgroundColor: PALETTE.accentSoft,
            color: '#F5B5B9',
            border: 'none',
            '& .MuiAlert-icon': {
              color: PALETTE.accent,
            },
          },
        },
      ],
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
            },
          },
        },
      },
    },
  },
});

const REPO_URL = strings.links.repoUrl;
const API_BASE = strings.links.apiBase;
const RELEASES_URL = strings.links.releasesUrl;
const ISSUES_URL = strings.links.issuesUrl;

const GALLERY_REPO = 'RTLauncher/website';
const GALLERY_PATH = 'public/images/gallary';
const GALLERY_API_URL = `https://api.github.com/repos/${GALLERY_REPO}/contents/${GALLERY_PATH}`;
const GALLERY_COMMITS_URL = `https://api.github.com/repos/${GALLERY_REPO}/commits`;

type ScreenId = 'home' | 'docs' | 'requirements' | 'releases' | 'gallery' | 'mods' | 'tools';
type StuffCategory = 'play' | 'controls' | 'visuals';

interface GalleryItem {
  name: string;
  title: string;
  url: string;
  publishedAt: string | null;
}

const formatGalleryTitle = (filename: string) =>
  filename
    .replace(/\.[^.]+$/, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  'Loading_Screen.jpg',
  'Tittle_Screen.jpg',
  'Controls_Editor.jpg',
  'Tittle_Screen_but_Unique_Dark.jpg',
].map((name) => ({
  name,
  title: formatGalleryTitle(name),
  url: `/images/gallary/${name}`,
  publishedAt: '2026-12-29T05:30:36-08:00',
}));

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
  category: StuffCategory;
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

const SCREEN_IDS: readonly ScreenId[] = ['home', 'docs', 'requirements', 'releases', 'gallery', 'mods', 'tools'];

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
  {id: 'mods', label: strings.header.topNav.mods},
  {id: 'tools', label: strings.header.topNav.tools},
];

const MOBILE_NAV: readonly {id: ScreenId; hash: string; label: string}[] = [
  {id: 'home', hash: '#home', label: strings.header.mobileNav.home},
  {id: 'docs', hash: '#docs', label: strings.header.mobileNav.docs},
  {id: 'requirements', hash: '#requirements', label: strings.header.mobileNav.requirements},
  {id: 'releases', hash: '#releases', label: strings.header.mobileNav.releases},
  {id: 'mods', hash: '#mods', label: strings.header.mobileNav.mods},
  {id: 'tools', hash: '#tools', label: strings.header.mobileNav.tools},
  {id: 'gallery', hash: '#gallery', label: strings.header.mobileNav.gallery},
];

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {dateStyle: 'medium'});
};

const formatRelativeTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const diffSeconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) {
    return `${diffSeconds} ${diffSeconds === 1 ? 'second' : 'seconds'} ago`;
  }
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
  const weeks = Math.floor(days / 7);
  if (days < 30) {
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  const months = Math.floor(days / 30);
  if (days < 365) {
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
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

const formatExternalHost = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

/** Original monochrome RTLauncher isometric cube logo */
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

/** Borderless filled Chip button used for "On this page" jump links */
function PageChip({
  label,
  href,
  onClick,
}: {
  label: string;
  href: string;
  onClick: (e?: React.MouseEvent) => void;
}) {
  return (
    <Chip
      component="a"
      href={href}
      label={label}
      clickable
      onClick={onClick}
      size="small"
      sx={{
        height: 32,
        px: 0.75,
        border: 'none',
        borderRadius: '16px',
        bgcolor: PALETTE.chipBg,
        color: PALETTE.textPrimary,
        textDecoration: 'none',
        fontSize: '0.8125rem',
        fontWeight: 500,
        '&:hover': {
          bgcolor: PALETTE.chipHover,
          color: '#FFFFFF',
        },
        '&:focus-visible': {
          outline: `2px solid ${PALETTE.accent}`,
          outlineOffset: 2,
        },
      }}
    />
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
            bgcolor: PALETTE.chipBg,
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
              bgcolor: PALETTE.codeBg,
              border: 'none',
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
              borderColor: PALETTE.borderStrong,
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
  const [pendingExternalUrl, setPendingExternalUrl] = useState<string | null>(null);
  const [compilerModId, setCompilerModId] = useState('');

  const [stuffFilter, setStuffFilter] = useState<StuffCategory>('play');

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

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [loadedGalleryImages, setLoadedGalleryImages] = useState<Record<string, boolean>>({});
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);

  // Don't mount Tabs on mobile: it measures layout even while hidden (forced reflow)
  const isDesktop = useMediaQuery(darkTheme.breakpoints.up('md'), {noSsr: true});

  const headerRef = useRef<HTMLElement | null>(null);
  const relRequestedRef = useRef(false);
  const comRequestedRef = useRef(false);
  const galleryRequestedRef = useRef(false);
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

  const fetchGallery = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const res = await fetch(GALLERY_API_URL);
      if (!res.ok) return;
      const entries = (await res.json()) as {
        name: string;
        type: string;
        download_url: string | null;
      }[];
      const imageFiles = entries.filter(
        (entry) =>
          entry.type === 'file' &&
          Boolean(entry.download_url) &&
          /\.(png|jpe?g|webp|gif)$/i.test(entry.name)
      );
      if (imageFiles.length === 0) return;

      const items = await Promise.all(
        imageFiles.map(async (file): Promise<GalleryItem> => {
          let publishedAt: string | null = null;
          try {
            const commitRes = await fetch(
              `${GALLERY_COMMITS_URL}?path=${encodeURIComponent(`${GALLERY_PATH}/${file.name}`)}&page=1&per_page=1`
            );
            if (commitRes.ok) {
              const commitData = (await commitRes.json()) as GitHubCommit[];
              publishedAt = commitData[0]?.commit?.author?.date ?? null;
            }
          } catch {
            // Keep null date if commit lookup fails
          }
          return {
            name: file.name,
            title: formatGalleryTitle(file.name),
            url: safeHref(file.download_url, `/images/gallary/${file.name}`),
            publishedAt,
          };
        })
      );

      setGalleryItems(items);
    } catch {
      // Fallback to bundled local gallery images in public/images/gallary/
    } finally {
      setGalleryLoading(false);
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
    if (route.screen === 'gallery' && !galleryRequestedRef.current) {
      galleryRequestedRef.current = true;
      void fetchGallery();
    }
  }, [route.screen, fetchReleases, fetchCommits, fetchGallery]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const navigate = (hash: string) => (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setMenuOpen(false);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      applyRoute(parseHash());
    }
  };

  /** Intercept all external link clicks to show the leave-site confirmation popup */
  const handleExternalLinkCapture = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor || anchor.dataset.skipConfirm === 'true') return;

    const rawHref = anchor.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('/')) return;

    try {
      const parsed = new URL(anchor.href);
      if (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        parsed.hostname !== window.location.hostname
      ) {
        e.preventDefault();
        e.stopPropagation();
        setPendingExternalUrl(parsed.toString());
      }
    } catch {
      // Ignore malformed URLs
    }
  }, []);

  const filteredStuff = useMemo(() => {
    const items = strings.stuff.items.map((item) => ({
      ...item,
      meta: STUFF_META[item.id] ?? {category: 'play' as const, IconComponent: SmartphoneIcon},
    }));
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
      <Box
        onClickCapture={handleExternalLinkCapture}
        sx={{minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default'}}
      >
        {/* AppBar */}
        <AppBar
          ref={headerRef}
          position="sticky"
          color="default"
          enableColorOnDark
          sx={{
            zIndex: (theme) => theme.zIndex.appBar + 10,
            bgcolor: PALETTE.bg,
            border: 'none',
            boxShadow: menuOpen ? 'none' : undefined,
            transition: 'box-shadow 200ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Container maxWidth="lg" sx={{px: {xs: 2, sm: 3}}}>
            <Toolbar disableGutters sx={{minHeight: 64, justifyContent: 'space-between', gap: 2}}>
              <Link
                href="#home"
                onClick={navigate('#home')}
                aria-label={strings.site.brandName}
                underline="none"
                sx={{display: 'inline-flex', alignItems: 'center', flexShrink: 0}}
              >
                <BrandIcon height={32} />
              </Link>

              {isDesktop && (
                <Tabs
                  value={TOP_NAV.some((item) => item.id === route.screen) ? route.screen : false}
                  onChange={(_, value: ScreenId) => {
                    setMenuOpen(false);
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
              )}

              <Stack direction="row" spacing={1} sx={{alignItems: 'center', flexShrink: 0}}>
                <Button variant="contained" href="#releases" onClick={navigate('#releases')}>
                  {strings.header.downloadButton}
                </Button>
                <IconButton
                  color="inherit"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-label={menuOpen ? strings.header.closeMenuAria : strings.header.openMenuAria}
                  aria-expanded={menuOpen}
                  aria-controls="expanded-header-menu"
                  sx={{
                    display: 'inline-flex',
                    position: 'relative',
                    width: 40,
                    height: 40,
                  }}
                >
                  <MenuIcon
                    sx={{
                      position: 'absolute',
                      opacity: menuOpen ? 0 : 1,
                      transform: menuOpen ? 'rotate(90deg) scale(0.75)' : 'rotate(0deg) scale(1)',
                      transition: 'opacity 220ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.2, 0, 0, 1)',
                    }}
                  />
                  <CloseIcon
                    sx={{
                      position: 'absolute',
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.75)',
                      transition: 'opacity 220ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.2, 0, 0, 1)',
                    }}
                  />
                </IconButton>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Full-height subtly animated M2 header menu overlay (contains menu-only Gallery link) */}
        <Box
          id="expanded-header-menu"
          component="nav"
          aria-label={strings.header.mobileNavAriaLabel}
          aria-hidden={!menuOpen}
          sx={{
            display: 'block',
            position: 'fixed',
            inset: 0,
            pt: '64px',
            bgcolor: PALETTE.bg,
            zIndex: (theme) => theme.zIndex.appBar + 5,
            overflowY: 'auto',
            willChange: 'opacity, transform',
            transform: menuOpen ? 'translateY(0)' : 'translateY(-14px)',
            opacity: menuOpen ? 1 : 0,
            visibility: menuOpen ? 'visible' : 'hidden',
            pointerEvents: menuOpen ? 'auto' : 'none',
            transition: menuOpen
              ? 'opacity 280ms cubic-bezier(0.2, 0, 0, 1), transform 320ms cubic-bezier(0.2, 0, 0, 1), visibility 0ms linear 0ms'
              : 'opacity 220ms cubic-bezier(0.4, 0, 0.2, 1), transform 240ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0ms linear 240ms',
          }}
        >
          <Container maxWidth="lg" sx={{px: {xs: 2, sm: 3}, py: 3}}>
            <List disablePadding>
              {MOBILE_NAV.map((item, idx) => {
                const selected = !route.anchor && route.screen === item.id;
                return (
                  <ListItem
                    key={item.id}
                    disablePadding
                    sx={{
                      willChange: 'opacity, transform',
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? 'translateY(0)' : 'translateY(-6px)',
                      transition: menuOpen
                        ? `opacity 260ms cubic-bezier(0.2, 0, 0, 1) ${40 + idx * 35}ms, transform 280ms cubic-bezier(0.2, 0, 0, 1) ${40 + idx * 35}ms`
                        : 'opacity 160ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, transform 180ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
                    }}
                  >
                    <ListItemButton
                      component="a"
                      href={item.hash}
                      onClick={navigate(item.hash)}
                      selected={selected}
                      tabIndex={menuOpen ? 0 : -1}
                      sx={{
                        py: 2,
                        px: 2,
                        borderRadius: 1,
                        '&.Mui-selected': {
                          bgcolor: 'rgba(255, 255, 255, 0.06)',
                          color: '#FFFFFF',
                        },
                      }}
                    >
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            variant: 'button',
                            sx: {
                              fontSize: '0.95rem',
                              fontWeight: 500,
                              letterSpacing: '0.0892857143em',
                              color: selected ? '#FFFFFF' : PALETTE.textSecondary,
                            },
                          },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Container>
        </Box>

        {/* Main Content */}
        <Box component="main" sx={{flex: 1}}>
          {/* ================= HOME SCREEN ================= */}
          {route.screen === 'home' && (
            <Box>
              <Container component="section" id="home" maxWidth="lg" sx={{pt: {xs: 5, sm: 7}, pb: {xs: 6, sm: 8}}}>
                <Box sx={{maxWidth: 760}}>
                  <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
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

                  {/* On this page: borderless filled Chip buttons */}
                  <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={{mt: 4, flexWrap: 'wrap', alignItems: 'center'}}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{mr: 0.5}}>
                      {strings.home.onThisPageLabel}
                    </Typography>
                    <PageChip label={strings.home.aboutLink} href="#about" onClick={navigate('#about')} />
                    <PageChip label={strings.home.stuffLink} href="#stuff" onClick={navigate('#stuff')} />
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
                  <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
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
                      href={strings.links.horizonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2HorizonClient}
                    </Link>
                    {strings.about.paragraph2AfterHorizon}
                    <Link
                      href={strings.links.maintainerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                    >
                      {strings.about.paragraph2Maintainer}
                    </Link>
                    {strings.about.paragraph2Suffix}
                  </Typography>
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
                    <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                      {strings.stuff.eyebrow}
                    </Typography>
                    <Typography variant="h4" component="h2" sx={{fontWeight: 500, textWrap: 'balance'}}>
                      {strings.stuff.headline}
                    </Typography>
                  </Box>

                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={stuffFilter}
                    aria-label={strings.stuff.filterAriaLabel}
                    onChange={(_, val: StuffCategory | null) => {
                      if (val) setStuffFilter(val);
                    }}
                  >
                    <ToggleButton value="play">{strings.stuff.filters.play}</ToggleButton>
                    <ToggleButton value="controls">{strings.stuff.filters.controls}</ToggleButton>
                    <ToggleButton value="visuals">{strings.stuff.filters.visuals}</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>

                <Grid container spacing={2}>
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
                            borderRadius: 1,
                          }}
                        >
                          <CardContent sx={{p: 3, flex: 1}}>
                            <Stack direction="row" sx={{mb: 1, justifyContent: 'space-between', alignItems: 'center'}}>
                              <Typography variant="caption" color="text.secondary">
                                {item.categoryLabel}
                              </Typography>
                              <ItemIcon fontSize="small" sx={{color: '#CCCCCC'}} />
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
              </Container>

              {/* Explore Strip */}
              <Container component="section" maxWidth="lg" sx={{pt: 2, pb: 10}}>
                <Paper
                  elevation={2}
                  sx={{
                    borderRadius: 1,
                    px: {xs: 3, sm: 5},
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

                {/* Outlined Explore Cards */}
                <Grid container spacing={2} sx={{mt: 2}}>
                  {strings.explore.cards.map((link) => (
                    <Grid key={link.hash} size={{xs: 12, sm: 4}}>
                      <Card variant="outlined" sx={{height: '100%', borderRadius: 1}}>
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
                            <Stack direction="row" spacing={0.5} sx={{alignItems: 'center', color: PALETTE.accent}}>
                              <Typography variant="button">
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
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                  {strings.docs.eyebrow}
                </Typography>
                <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                  {strings.docs.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, maxWidth: '60ch', lineHeight: 1.6}}>
                  {strings.docs.subtitle}
                </Typography>

                {/* On this page: borderless filled Chip buttons */}
                <Stack direction="row" spacing={1} useFlexGap sx={{mt: 3, flexWrap: 'wrap', alignItems: 'center'}}>
                  <Typography variant="body2" color="text.secondary" sx={{mr: 0.5}}>
                    {strings.docs.onThisPageLabel}
                  </Typography>
                  <PageChip label="Guides" href="#guides" onClick={navigate('#guides')} />
                  <PageChip label={strings.docs.installLink} href="#install" onClick={navigate('#install')} />
                  <PageChip label={strings.docs.buildLink} href="#build" onClick={navigate('#build')} />
                  <PageChip label={strings.docs.faqLink} href="#help" onClick={navigate('#help')} />
                </Stack>
              </Box>

              <Divider />

              {/* Guides */}
              <Box component="section" id="guides" sx={{py: {xs: 4, sm: 6}, scrollMarginTop: 80}}>
                <Stack spacing={1.25}>
                  {strings.docs.guides.map((guide, guideIndex) => (
                    <Accordion
                      key={guide.id}
                      id={guide.id}
                      defaultExpanded={guideIndex === 0 || route.anchor === guide.id}
                      disableGutters
                      elevation={1}
                      sx={{
                        borderRadius: 1,
                        overflow: 'hidden',
                        scrollMarginTop: 80,
                        '&::before': {display: 'none'},
                      }}
                    >
                      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{px: {xs: 2, sm: 2.5}, py: 1}}>
                        <Box sx={{pr: 2}}>
                          <Typography variant="h6" component="h2">
                            {guide.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
                            {guide.summary}
                          </Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails sx={{px: {xs: 2, sm: 2.5}, pt: 0, pb: 3}}>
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
                </Stack>
              </Box>

              <Divider />

              {/* Installation */}
              <Box component="section" id="install" sx={{py: {xs: 5, sm: 7}, scrollMarginTop: 80}}>
                <Box sx={{mb: 3}}>
                  <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                    {strings.install.eyebrow}
                  </Typography>
                  <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                    {strings.install.headline}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{mt: 1, maxWidth: '58ch'}}>
                    {strings.install.subtitle}
                  </Typography>
                </Box>

                <Stack component="ol" spacing={1.25} sx={{listStyle: 'none', m: 0, p: 0}}>
                  {strings.install.steps.map((step, index) => (
                    <Card
                      component="li"
                      key={step.id}
                      elevation={1}
                      sx={{borderRadius: 1}}
                    >
                      <CardContent sx={{px: {xs: 2, sm: 2.5}, py: 2, '&:last-child': {pb: 2}}}>
                        <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                          {index + 1}. {step.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{mt: 0.5, lineHeight: 1.6}}>
                          {step.detail}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>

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
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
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

                <Paper
                  variant="outlined"
                  sx={{
                    mt: 4,
                    borderRadius: 1,
                    overflow: 'hidden',
                    bgcolor: 'transparent',
                    border: `1px solid ${PALETTE.border}`,
                    boxShadow: 'none',
                  }}
                >
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1.25,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                      borderBottom: `1px solid ${PALETTE.border}`,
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
                  </Box>
                  <Box>
                    <Box
                      component="pre"
                      sx={{m: 0, p: 3, overflowX: 'auto', fontSize: 14, lineHeight: 1.7, color: 'text.primary'}}
                    >
                      <code>{strings.build.command}</code>
                    </Box>
                  </Box>
                </Paper>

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
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                  {strings.help.eyebrow}
                </Typography>
                <Typography variant="h4" component="h2" sx={{fontWeight: 500}}>
                  {strings.help.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1, mb: 3, maxWidth: '58ch'}}>
                  {strings.help.subtitle}
                </Typography>

                <Stack spacing={1.25}>
                  {strings.help.items.map((item) => (
                    <Accordion
                      key={item.question}
                      disableGutters
                      elevation={0}
                      sx={{
                        borderRadius: 1,
                        overflow: 'hidden',
                        bgcolor: 'transparent',
                        border: `1px solid ${PALETTE.border}`,
                        boxShadow: 'none',
                        '&::before': {display: 'none'},
                      }}
                    >
                      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{px: {xs: 2, sm: 2.5}, py: 0.5}}>
                        <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                          {item.question}
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{px: {xs: 2, sm: 2.5}, pt: 0, pb: 2.5}}>
                        <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.65, maxWidth: '65ch'}}>
                          {item.answer}
                        </Typography>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Stack>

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
          {route.screen === 'requirements' && (() => {
            const specByTerm = new Map(strings.details.specs.map((row) => [row.term, row.value]));
            const highlights = [
              {
                label: 'Game version',
                value: specByTerm.get('Game version') ?? 'Minecraft: Java Edition 26.3',
                Icon: SportsEsportsIcon,
              },
              {
                label: 'Android',
                value: specByTerm.get('Android') ?? '8.0 (API 26) or newer',
                Icon: SmartphoneIcon,
              },
              {
                label: 'Free storage',
                value: specByTerm.get('Free storage') ?? 'About 1.5–2 GB',
                Icon: TuneIcon,
              },
              {
                label: 'Price',
                value: specByTerm.get('Price') ?? 'Free',
                Icon: CheckIcon,
              },
            ];
            const hardwareTerms = new Set(['Android', 'Architectures', 'Graphics', 'Free storage']);
            const hardwareSpecs = strings.details.specs.filter((row) => hardwareTerms.has(row.term));
            const runtimeSpecs = strings.details.specs.filter((row) => !hardwareTerms.has(row.term));

            return (
              <Container component="section" maxWidth="lg" sx={{py: {xs: 6, sm: 8}}}>
                <Box sx={{maxWidth: '64ch'}}>
                  <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                    {strings.details.eyebrow}
                  </Typography>
                  <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                    {strings.details.headline}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, lineHeight: 1.6}}>
                    {strings.details.subtitle}
                  </Typography>
                </Box>

                {/* Highlight Cards */}
                <Grid container spacing={2} sx={{mt: 4}}>
                  {highlights.map(({label, value, Icon}) => (
                    <Grid key={label} size={{xs: 12, sm: 6, md: 3}}>
                      <Card elevation={1} sx={{height: '100%', borderRadius: 1}}>
                        <CardContent sx={{p: 2.5}}>
                          <Stack direction="row" sx={{justifyContent: 'space-between', alignItems: 'center', mb: 1.25}}>
                            <Typography variant="caption" color="text.secondary" sx={{textTransform: 'uppercase', letterSpacing: '0.06em'}}>
                              {label}
                            </Typography>
                            <Icon fontSize="small" sx={{color: PALETTE.textSecondary}} />
                          </Stack>
                          <Typography variant="subtitle1" sx={{fontWeight: 500, fontVariantNumeric: 'tabular-nums', lineHeight: 1.4}}>
                            {value}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>

                {/* Grouped Specifications (outlined, no background) */}
                <Grid container spacing={2} sx={{mt: 2}}>
                  {[
                    {title: 'Compatibility & Hardware', items: hardwareSpecs},
                    {title: 'Build & Runtime', items: runtimeSpecs},
                  ].map((group) => (
                    <Grid key={group.title} size={{xs: 12, md: 6}}>
                      <Card variant="outlined" sx={{height: '100%', borderRadius: 1}}>
                        <CardContent sx={{p: {xs: 2.5, sm: 3}}}>
                          <Typography variant="subtitle1" component="h2" sx={{fontWeight: 500, mb: 1.5}}>
                            {group.title}
                          </Typography>
                          <Divider />
                          <Stack divider={<Divider />} sx={{mt: 0.5}}>
                            {group.items.map((row) => (
                              <Box key={row.term} sx={{py: 1.75}}>
                                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 0.25}}>
                                  {row.term}
                                </Typography>
                                <Typography variant="body2" sx={{fontWeight: 500, fontVariantNumeric: 'tabular-nums', lineHeight: 1.55}}>
                                  {row.value}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>

                {/* Credits & Upstream */}
                <Box sx={{mt: 7}}>
                  <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                    {strings.credits.eyebrow}
                  </Typography>
                  <Typography variant="h5" component="h2" sx={{fontWeight: 500}}>
                    {strings.credits.headline}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, maxWidth: '62ch'}}>
                    {strings.credits.subtitle}
                  </Typography>

                  <Grid container spacing={2} sx={{mt: 2}}>
                    {strings.credits.items.map((credit) => (
                      <Grid key={credit.name} size={{xs: 12, md: 4}}>
                        <Card elevation={1} sx={{height: '100%', borderRadius: 1}}>
                          <CardActionArea
                            component="a"
                            href={safeHref(credit.url, REPO_URL)}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}
                          >
                            <CardContent sx={{p: 3, flex: 1, display: 'flex', flexDirection: 'column', gap: 1}}>
                              <Stack direction="row" sx={{justifyContent: 'space-between', alignItems: 'flex-start', gap: 1}}>
                                <Typography variant="subtitle1" component="h3" sx={{fontWeight: 500}}>
                                  {credit.name}
                                </Typography>
                                <OpenInNewIcon fontSize="small" sx={{color: PALETTE.textSecondary, flexShrink: 0, mt: 0.25}} />
                              </Stack>
                              <Typography variant="caption" color="text.secondary">
                                {credit.role} · {credit.author}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{mt: 0.5, lineHeight: 1.6}}>
                                {credit.note}
                              </Typography>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                <Stack direction="row" spacing={1.5} useFlexGap sx={{mt: 5, flexWrap: 'wrap'}}>
                  <Button variant="contained" startIcon={<CodeIcon />} href="#build" onClick={navigate('#build')}>
                    {strings.details.primaryCta}
                  </Button>
                  <Button variant="outlined" startIcon={<HelpIcon />} href="#help" onClick={navigate('#help')}>
                    {strings.details.secondaryCta}
                  </Button>
                </Stack>
              </Container>
            );
          })()}

          {/* ================= MERGED RELEASES & COMMITS SCREEN ================= */}
          {route.screen === 'releases' && (
            <Container maxWidth="md" sx={{py: {xs: 6, sm: 8}}}>
              <Box sx={{mb: 4}}>
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                  {strings.releases.eyebrow}
                </Typography>
                <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                  {strings.releases.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1}}>
                  {strings.releases.subtitle}
                </Typography>

                {/* On this page: borderless filled Chip buttons */}
                <Stack direction="row" spacing={1} useFlexGap sx={{mt: 3, flexWrap: 'wrap', alignItems: 'center'}}>
                  <Typography variant="body2" color="text.secondary" sx={{mr: 0.5}}>
                    {strings.releases.onThisPageLabel}
                  </Typography>
                  <PageChip label={strings.releases.releasesLink} href="#releases" onClick={navigate('#releases')} />
                  <PageChip label={strings.releases.commitsLink} href="#commits" onClick={navigate('#commits')} />
                </Stack>
              </Box>

              {((relLoading && !releases) || (comLoading && commits.length === 0)) ? (
                <Box
                  aria-live="polite"
                  sx={{
                    py: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CircularProgress size={32} />
                </Box>
              ) : (
                <>
              <Box aria-live="polite">

                {!relLoading && relError && (
                  <Alert
                    severity="error"
                    sx={{borderRadius: 1}}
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
                  <Paper elevation={1} sx={{borderRadius: 1, p: 3}}>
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
                                color="secondary"
                                href={safeHref(asset.browser_download_url, RELEASES_URL)}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<DownloadIcon fontSize="small" />}
                                sx={{
                                  textTransform: 'none',
                                  letterSpacing: 0,
                                  border: 'none',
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
                              borderRadius: 1,
                              p: {xs: 2.5, sm: 3},
                            }}
                          >
                            <Stack direction="row" spacing={1} useFlexGap sx={{mb: 1.25, flexWrap: 'wrap', alignItems: 'center'}}>
                              <Chip
                                label={strings.releases.latestLabel}
                                size="small"
                                sx={{
                                  height: 24,
                                  borderRadius: 1,
                                  border: 'none',
                                  bgcolor: 'rgba(74, 222, 128, 0.14)',
                                  color: '#4ADE80',
                                  fontWeight: 500,
                                  fontSize: '0.75rem',
                                  letterSpacing: '0.03em',
                                }}
                              />
                              {latest.prerelease && (
                                <Chip
                                  label={strings.releases.prereleaseLabel}
                                  size="small"
                                  sx={{
                                    height: 24,
                                    borderRadius: 1,
                                    border: 'none',
                                    bgcolor: 'rgba(232, 121, 249, 0.14)',
                                    color: '#E879F9',
                                    fontWeight: 500,
                                    fontSize: '0.75rem',
                                    letterSpacing: '0.03em',
                                  }}
                                />
                              )}
                            </Stack>
                            <Typography variant="h5" component="h2" sx={{fontWeight: 500, overflowWrap: 'anywhere'}}>
                              {latest.name || latest.tag_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, fontVariantNumeric: 'tabular-nums'}}>
                              <span title={formatDate(latestDateStr)}>{formatRelativeTime(latestDateStr)}</span>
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
                              <Stack spacing={1.25} sx={{mb: 2}}>
                                {older.map((rel) => {
                                  const relDateStr = rel.published_at || rel.created_at;
                                  return (
                                    <Accordion
                                      key={rel.id}
                                      disableGutters
                                      elevation={0}
                                      sx={{
                                        borderRadius: 1,
                                        bgcolor: 'transparent',
                                        border: `1px solid ${PALETTE.border}`,
                                        boxShadow: 'none',
                                        '&::before': {display: 'none'},
                                        '&:first-of-type, &:last-of-type': {borderRadius: 1},
                                      }}
                                    >
                                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Stack direction="row" spacing={1.25} useFlexGap sx={{alignItems: 'center', flexWrap: 'wrap'}}>
                                          <Typography variant="subtitle2" component="h2">
                                            {rel.name || rel.tag_name}
                                          </Typography>
                                          <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                                            <span title={formatDate(relDateStr)}>{formatRelativeTime(relDateStr)}</span>
                                          </Typography>
                                          {rel.prerelease && (
                                            <Chip
                                              label={strings.releases.prereleaseLabel}
                                              size="small"
                                              sx={{
                                                height: 22,
                                                borderRadius: 1,
                                                border: 'none',
                                                bgcolor: 'rgba(232, 121, 249, 0.14)',
                                                color: '#E879F9',
                                                fontWeight: 500,
                                                fontSize: '0.7rem',
                                                letterSpacing: '0.03em',
                                              }}
                                            />
                                          )}
                                        </Stack>
                                      </AccordionSummary>
                                      <AccordionDetails sx={{pt: 0}}>
                                        {rel.body && rel.body.trim().length > 0 && (
                                          <MarkdownBody content={rel.body} />
                                        )}
                                        {rel.assets.length > 0 && renderAssets(rel)}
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

              {/* Commits section */}
              <Divider sx={{mt: 8, mb: 6}} />
              <Box component="section" id="commits" sx={{scrollMarginTop: 80}}>
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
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

                <Stack aria-live="polite" spacing={1} sx={{mt: 3}}>
                  {filteredCommits.map((c) => {
                    const title = c.commit.message.split('\n')[0];
                    return (
                      <Card key={c.sha} elevation={1} sx={{borderRadius: 1}}>
                        <CardActionArea
                          component="a"
                          href={safeHref(c.html_url, REPO_URL)}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{px: {xs: 2.5, sm: 3}, py: 2, display: 'block'}}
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
                        </CardActionArea>
                      </Card>
                    );
                  })}

                  {!comLoading && !comError && commits.length > 0 && filteredCommits.length === 0 && (
                    <Paper elevation={1} sx={{borderRadius: 1, p: 3}}>
                      <Typography variant="body2" color="text.secondary">
                        {strings.commits.emptySearchPrefix}
                        {comQuery.trim()}
                        {strings.commits.emptySearchSuffix}
                      </Typography>
                    </Paper>
                  )}

                  {comLoading && commits.length > 0 && (
                    <Box
                      sx={{
                        py: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CircularProgress size={24} />
                    </Box>
                  )}

                  {comError && (
                    <Alert severity="error" sx={{borderRadius: 1}}>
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
                </>
              )}
            </Container>
          )}

          {/* ================= MODS SCREEN ================= */}
          {route.screen === 'mods' && (
            <Container component="section" maxWidth="lg" sx={{py: {xs: 6, sm: 8}}}>
              <ModsView
                palette={PALETTE}
                onOpenExternal={(url) => setPendingExternalUrl(url)}
                onOpenInCompiler={(modId) => {
                  setCompilerModId(modId);
                  window.location.hash = '#tools';
                }}
              />
            </Container>
          )}

          {/* ================= TOOLS SCREEN ================= */}
          {route.screen === 'tools' && (
            <Container component="section" maxWidth="lg" sx={{py: {xs: 6, sm: 8}}}>
              <ToolsView
                initialModId={compilerModId}
                palette={PALETTE}
                onOpenExternal={(url) => setPendingExternalUrl(url)}
              />
            </Container>
          )}

          {/* ================= GALLERY SCREEN (MENU ONLY) ================= */}
          {route.screen === 'gallery' && (
            <Container component="section" maxWidth="lg" sx={{py: {xs: 6, sm: 8}}}>
              <Box sx={{maxWidth: '64ch', mb: 4}}>
                <Typography variant="overline" color="text.secondary" gutterBottom sx={{display: 'block'}}>
                  {strings.gallery.eyebrow}
                </Typography>
                <Typography variant="h3" component="h1" sx={{fontWeight: 500}}>
                  {strings.gallery.headline}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{mt: 1.5, lineHeight: 1.6}}>
                  {strings.gallery.subtitle}
                </Typography>
              </Box>

              <Grid container spacing={2}>
                {galleryLoading
                  ? [0, 1, 2, 3].map((idx) => (
                      <Grid key={`gallery-skeleton-${idx}`} size={{xs: 12, sm: 6}}>
                        <Card elevation={1} sx={{borderRadius: 1, overflow: 'hidden'}}>
                          <Skeleton
                            variant="rectangular"
                            animation="wave"
                            sx={{
                              width: '100%',
                              height: 'auto',
                              aspectRatio: '16 / 9',
                              bgcolor: PALETTE.surface2,
                            }}
                          />
                        </Card>
                      </Grid>
                    ))
                  : galleryItems.map((item) => {
                      const isLoaded = Boolean(loadedGalleryImages[item.url]);
                      return (
                        <Grid key={item.name} size={{xs: 12, sm: 6}}>
                          <Card elevation={1} sx={{height: '100%', borderRadius: 1, overflow: 'hidden'}}>
                            <CardActionArea
                              onClick={() => setSelectedGalleryItem(item)}
                              aria-label={`Open ${item.title}`}
                              sx={{height: '100%', display: 'block', position: 'relative', aspectRatio: '16 / 9'}}
                            >
                              {!isLoaded && (
                                <Skeleton
                                  variant="rectangular"
                                  animation="wave"
                                  sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    bgcolor: PALETTE.surface2,
                                  }}
                                />
                              )}
                              <Box
                                component="img"
                                src={item.url}
                                alt={`${item.title} — RTLauncher screenshot`}
                                loading="lazy"
                                onLoad={() =>
                                  setLoadedGalleryImages((prev) =>
                                    prev[item.url] ? prev : {...prev, [item.url]: true}
                                  )
                                }
                                onError={() =>
                                  setLoadedGalleryImages((prev) =>
                                    prev[item.url] ? prev : {...prev, [item.url]: true}
                                  )
                                }
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  display: 'block',
                                  bgcolor: PALETTE.bg,
                                  opacity: isLoaded ? 1 : 0,
                                  transition: 'opacity 240ms ease',
                                }}
                              />
                            </CardActionArea>
                          </Card>
                        </Grid>
                      );
                    })}
              </Grid>
            </Container>
          )}
        </Box>

        {/* Compact Footer */}
        <Box component="footer" sx={{mt: 4, bgcolor: PALETTE.bg}}>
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

        {/* External Link Confirmation Popup (#1E1E1E bg, #FFFFFF title, text-only #F0323E buttons) */}
        <Dialog
          open={Boolean(pendingExternalUrl)}
          onClose={() => setPendingExternalUrl(null)}
          aria-labelledby="leave-site-dialog-title"
          maxWidth="xs"
          fullWidth
          slotProps={{
            paper: {
              sx: {
                bgcolor: '#1E1E1E',
                backgroundImage: 'none',
                border: `1px solid ${PALETTE.border}`,
              },
            },
          }}
        >
          <DialogTitle id="leave-site-dialog-title" sx={{color: '#FFFFFF', fontWeight: 500}}>
            Leaving {strings.site.brandName}
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{color: PALETTE.textSecondary, lineHeight: 1.6}}>
              You are about to open an external link on{' '}
              <Box component="span" sx={{color: '#FFFFFF', fontWeight: 500}}>
                {pendingExternalUrl ? formatExternalHost(pendingExternalUrl) : ''}
              </Box>
              .
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{px: 2, pb: 1.5}}>
            <Button
              variant="text"
              onClick={() => setPendingExternalUrl(null)}
              sx={{color: '#F0323E', '&:hover': {bgcolor: PALETTE.accentSoft}}}
            >
              Cancel
            </Button>
            {pendingExternalUrl && (
              <Button
                variant="text"
                component="a"
                href={pendingExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-skip-confirm="true"
                onClick={() => setPendingExternalUrl(null)}
                sx={{color: '#F0323E', '&:hover': {bgcolor: PALETTE.accentSoft}}}
              >
                Continue
              </Button>
            )}
          </DialogActions>
        </Dialog>

        {/* Gallery Image Preview Dialog */}
        <Dialog
          open={Boolean(selectedGalleryItem)}
          onClose={() => setSelectedGalleryItem(null)}
          aria-labelledby="gallery-preview-title"
          maxWidth="lg"
          fullWidth
          slotProps={{
            paper: {
              sx: {
                bgcolor: '#1E1E1E',
                backgroundImage: 'none',
                border: `1px solid ${PALETTE.border}`,
              },
            },
          }}
        >
          {selectedGalleryItem && (
            <>
              <DialogTitle id="gallery-preview-title" sx={{color: '#FFFFFF', fontWeight: 500}}>
                {selectedGalleryItem.title}
                {selectedGalleryItem.publishedAt && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{display: 'block', mt: 0.25, fontVariantNumeric: 'tabular-nums'}}
                  >
                    {formatRelativeTime(selectedGalleryItem.publishedAt)} · {formatDate(selectedGalleryItem.publishedAt)}
                  </Typography>
                )}
              </DialogTitle>
              <DialogContent sx={{pt: 0}}>
                <Box
                  component="img"
                  src={selectedGalleryItem.url}
                  alt={`${selectedGalleryItem.title} — RTLauncher screenshot`}
                  sx={{
                    width: '100%',
                    maxHeight: '72vh',
                    objectFit: 'contain',
                    display: 'block',
                    borderRadius: 1,
                    bgcolor: PALETTE.bg,
                  }}
                />
              </DialogContent>
              <DialogActions sx={{px: 2, pb: 1.5}}>
                <Button
                  variant="text"
                  onClick={() => setSelectedGalleryItem(null)}
                  sx={{color: '#F0323E', '&:hover': {bgcolor: PALETTE.accentSoft}}}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

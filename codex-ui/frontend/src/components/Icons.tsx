/* Shared inline SVG icons (no emoji, no external assets). Paths are the
   same shapes as the previous vanilla replica. */
import type { ReactNode } from "react";

type P = { size?: number };

function Svg({ size = 16, children }: P & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{children}</svg>
  );
}

export const IconCollapse = ({ size = 20 }: P) => (
  <Svg size={size}><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M9.5 4v16" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconHome = ({ size = 20 }: P) => (
  <Svg size={size}><path d="M12 2.8 3 10.2V20a1 1 0 0 0 1 1h5v-6h6v6h5a1 1 0 0 0 1-1v-9.8L12 2.8Z" fill="currentColor" /></Svg>
);
export const IconFiles = ({ size = 20 }: P) => (
  <Svg size={size}><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M15.5 8.5v-3A2.5 2.5 0 0 0 13 3H6a2.5 2.5 0 0 0-2.5 2.5v7A2.5 2.5 0 0 0 6 15h2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconCalendar = ({ size = 20 }: P) => (
  <Svg size={size}><rect x="3.5" y="5" width="17" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M9 15.5l2 2 4-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconCompass = ({ size = 20 }: P) => (
  <Svg size={size}><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></Svg>
);
export const IconMore = ({ size = 20 }: P) => (
  <Svg size={size}><circle cx="5" cy="12" r="1.7" fill="currentColor" /><circle cx="12" cy="12" r="1.7" fill="currentColor" /><circle cx="19" cy="12" r="1.7" fill="currentColor" /></Svg>
);
export const IconImages = ({ size = 20 }: P) => (
  <Svg size={size}><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="9" cy="10" r="1.6" fill="currentColor" /><path d="M3.5 17.5 10 12l3.5 3 3-2.5 4 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></Svg>
);
export const IconDots = ({ size = 20 }: P) => (
  <Svg size={size}><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="40 14" strokeLinecap="round" transform="rotate(45 12 12)" /><path d="M12 8.5 15.5 12 12 15.5 8.5 12 12 8.5Z" fill="currentColor" /></Svg>
);
export const IconSearch = ({ size = 17 }: P) => (
  <Svg size={size}><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const IconFilter = ({ size = 17 }: P) => (
  <Svg size={size}><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="15" cy="7" r="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="9" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17" cy="17" r="2" fill="none" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconChevronDown = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
/* Round 9: the right chevron on the Chat home recent rows. */
export const IconChevronRight = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconPlus = ({ size = 16 }: P) => (
  <Svg size={size}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const IconEdit = ({ size = 16 }: P) => (
  <Svg size={size}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></Svg>
);
export const IconDot = ({ size = 16 }: P) => (
  <Svg size={size}><path d="M12 3a7 7 0 0 0-7 7v9.2l2.4-1.9 2.3 1.9 2.3-1.9 2.3 1.9 2.3-1.9 2.4 1.9V10a7 7 0 0 0-7-7Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="9.4" cy="10.5" r="1.2" fill="currentColor" /><circle cx="14.6" cy="10.5" r="1.2" fill="currentColor" /></Svg>
);
export const IconFolder = ({ size = 16 }: P) => (
  <Svg size={size}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></Svg>
);
export const IconAttach = ({ size = 16 }: P) => (
  <Svg size={size}><path d="M20 11.5 13.5 18a5 5 0 0 1-7-7L16 1.5a3.5 3.5 0 0 1 5 5L11.5 16a2 2 0 0 1-3-3L17 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconImage = ({ size = 16 }: P) => (
  <Svg size={size}><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="9" cy="10" r="1.6" fill="currentColor" /><path d="M3.5 17.5 10 12l3.5 3 3-2.5 4 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></Svg>
);
export const IconMic = ({ size = 16 }: P) => (
  <Svg size={size}><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></Svg>
);
export const IconVoice = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const IconSend = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconBack = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconForward = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconShare = ({ size = 16 }: P) => (
  <Svg size={size}><circle cx="6" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="18" cy="6" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="18" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconGlobe = ({ size = 16 }: P) => (
  <Svg size={size}><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3 12h18M12 3c2.8 2.6 4 5.7 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.7-4-9s1.2-6.4 4-9Z" fill="none" stroke="currentColor" strokeWidth="1.6" /></Svg>
);
export const IconApps = ({ size = 16 }: P) => (
  <Svg size={size}><rect x="3" y="3" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x="13" y="3" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x="3" y="13" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x="13" y="13" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconClose = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const IconPanel = ({ size = 16 }: P) => (
  <Svg size={size}><rect x="3" y="4" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M15 4v16" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconTerm = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M4 17l6-5-6-5M12 19h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconFile = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M6 2.5h8L19 8v13.5H6V2.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M13.5 2.5V8H19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></Svg>
);
export const IconWarn = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M12 3 22 20H2L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M12 10v4.5M12 17.5v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const IconLock = ({ size = 16 }: P) => (
  <Svg size={size}><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" /></Svg>
);
export const IconSparkle = ({ size = 15 }: P) => (
  <Svg size={size}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" fill="currentColor" /></Svg>
);
export const IconCheck = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

/* Round 9 (Mac mac_model_picker_effort.jpg): the circular reset arrow
   at the top-right of the effort slider panel. */
export const IconReset = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M4.5 17.5v-5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

/* Round 9 (Mac mac_chat_share.jpg): the chain-link icon on the
   "Copy link" button of the share dialog. */
export const IconLink = ({ size = 14 }: P) => (
  <Svg size={size}><path d="M10 14a4 4 0 0 0 6 .4l2.5-2.5a4 4 0 0 0-5.6-5.6L11.5 7.7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M14 10a4 4 0 0 0-6-.4L5.5 12a4 4 0 0 0 5.6 5.6l1.4-1.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></Svg>
);

/* Round 8 (Mac mac_codex_empty.jpg): the Codex empty-state hero mark —
   a cloud outline containing ">_". Drawn from the screenshot, not from
   any icon font. */
export const IconCloudTerminal = ({ size = 40 }: P) => (
  <Svg size={size}>
    <path d="M17.8 18.5a4.2 4.2 0 0 0 .7-8.34 5.6 5.6 0 0 0-10.9 1.3A3.7 3.7 0 0 0 8.2 18.5h9.6Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M9.2 11.2l2 1.8-2 1.8M13.4 15.2h2.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// Unified UI icon set from Lucide (ISC): one consistent 24x24 stroke icon pack across the whole app.
import {
  Archive, ArchiveRestore, ArrowLeft, ArrowLeftRight, ArrowUp, Asterisk, BookOpen, Check, ChevronDown, ChevronUp, ChevronsUpDown, Circle, CircleCheck, Code, Copy, CopyPlus,
  Crosshair, Download, ExternalLink, Eye, File, FileText, Frame, GitBranch, Globe, FolderOpen, Hand, House, Image, Layers, LayoutDashboard, Lock, Maximize2,
  MessageSquare, Minimize2, Minus, MoreHorizontal, MousePointer2, Palette, PanelBottom, PanelLeft, PanelRight, PanelsTopLeft, Paperclip, Pencil, PenTool, Pin,
  Plus, Presentation, Puzzle, Save, Search, Settings, Shapes, SlidersHorizontal, Smartphone, Sparkle, Square, Star, Trash2, TriangleAlert, Type,
  WandSparkles, X, Zap,
  type IconNode,
} from "lucide";

export const ICONS = {
  alert: TriangleAlert,
  antigravity: Sparkle,
  archive: Archive,
  back: ArrowLeft,
  branch: GitBranch,
  book: BookOpen,
  check: Check,
  chevron: ChevronDown,
  chevronUp: ChevronUp,
  chevrons: ChevronsUpDown,
  circle: Circle,
  claude: Asterisk,
  close: X,
  code: Code,
  comment: MessageSquare,
  copy: Copy,
  doc: FileText,
  done: CircleCheck,
  download: Download,
  duplicate: CopyPlus,
  edit: Pencil,
  external: ExternalLink,
  eye: Eye,
  file: File,
  folder: FolderOpen,
  frame: Frame,
  hand: Hand,
  home: House,
  layers: Layers,
  web: Globe,
  dashboard: LayoutDashboard,
  maximize: Maximize2,
  minimize: Minimize2,
  minus: Minus,
  more: MoreHorizontal,
  panelBottom: PanelBottom,
  panelLeft: PanelLeft,
  panelRight: PanelRight,
  panels: PanelsTopLeft,
  pen: PenTool,
  pointer: MousePointer2,
  save: Save,
  slides: Presentation,
  sliders: SlidersHorizontal,
  square: Square,
  swap: ArrowLeftRight,
  text: Type,
  trash: Trash2,
  unarchive: ArchiveRestore,
  attach: Paperclip,
  paperclip: Paperclip,
  fix: WandSparkles,
  flash: Zap,
  follow: Crosshair,
  gear: Settings,
  image: Image,
  lock: Lock,
  palette: Palette,
  phone: Smartphone,
  pin: Pin,
  plus: Plus,
  puzzle: Puzzle,
  search: Search,
  send: ArrowUp,
  shape: Shapes,
  star: Star,
  starred: Star,
} satisfies Record<string, IconNode>;

export type IconName = keyof typeof ICONS;
export const FILLED_ICONS = new Set<IconName>(["antigravity", "starred"]);
export const isIcon = (s: unknown): s is IconName => typeof s === "string" && s in ICONS;

// For the composer's chips, which are built as DOM outside React.
export function iconSvg(n: IconName) {
  const body = ICONS[n].map(([tag, attrs]) => {
    const props = Object.entries(attrs)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}="${String(v).replace(/"/g, "&quot;")}"`)
      .join(" ");
    return `<${tag} ${props}/>`;
  }).join("");
  return `<svg class="g${FILLED_ICONS.has(n) ? " filled" : ""}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

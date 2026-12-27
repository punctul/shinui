import type { LucideIcon, LucideProps } from "lucide-react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  File,
  Folder,
  Heart,
  Info,
  Plus,
  Rocket,
  Search,
  Settings,
  Share2,
  Sparkles,
  Star,
  User,
} from "lucide-react";

interface PresetIconEntry {
  name: string;
  Icon: LucideIcon;
  /** Lucide export name used by generated code snippets. */
  importName: string;
}

const PRESET_ICON_TABLE: readonly PresetIconEntry[] = [
  { name: "rocket", Icon: Rocket, importName: "Rocket" },
  { name: "star", Icon: Star, importName: "Star" },
  { name: "arrow", Icon: ArrowRight, importName: "ArrowRight" },
  { name: "plus", Icon: Plus, importName: "Plus" },
  { name: "sparkles", Icon: Sparkles, importName: "Sparkles" },
  { name: "clock", Icon: Clock, importName: "Clock" },
  { name: "check", Icon: Check, importName: "Check" },
  { name: "settings", Icon: Settings, importName: "Settings" },
  { name: "user", Icon: User, importName: "User" },
  { name: "info", Icon: Info, importName: "Info" },
  { name: "warning", Icon: AlertTriangle, importName: "AlertTriangle" },
  { name: "search", Icon: Search, importName: "Search" },
  { name: "share", Icon: Share2, importName: "Share2" },
  { name: "download", Icon: Download, importName: "Download" },
  { name: "heart", Icon: Heart, importName: "Heart" },
  { name: "calendar", Icon: Calendar, importName: "Calendar" },
  { name: "folder", Icon: Folder, importName: "Folder" },
  { name: "file", Icon: File, importName: "File" },
];

const PRESET_ICONS: ReadonlyMap<string, PresetIconEntry> = new Map(
  PRESET_ICON_TABLE.map((entry) => [entry.name, entry]),
);

export const PRESET_ICON_NAMES: readonly string[] = PRESET_ICON_TABLE.map((entry) => entry.name);

export function isPresetIconName(name: string): boolean {
  return PRESET_ICONS.has(name);
}

export function getPresetIconImportName(name: string): string {
  return PRESET_ICONS.get(name)?.importName ?? "";
}

interface PresetIconProps extends LucideProps {
  name: string;
}

export function PresetIcon({ name, size = 16, ...props }: PresetIconProps) {
  const entry = PRESET_ICONS.get(name);
  if (!entry) return null;
  const { Icon } = entry;
  return <Icon size={size} {...props} />;
}

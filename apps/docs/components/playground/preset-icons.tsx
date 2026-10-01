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

const PRESET_ICONS: Record<string, LucideIcon> = {
  rocket: Rocket,
  star: Star,
  arrow: ArrowRight,
  plus: Plus,
  sparkles: Sparkles,
  clock: Clock,
  check: Check,
  settings: Settings,
  user: User,
  info: Info,
  warning: AlertTriangle,
  search: Search,
  share: Share2,
  download: Download,
  heart: Heart,
  calendar: Calendar,
  folder: Folder,
  file: File,
};

export interface PresetIconProps extends LucideProps {
  name: string;
}

export function PresetIcon({ name, size = 16, ...props }: PresetIconProps) {
  const Icon = PRESET_ICONS[name];
  if (!Icon) return null;
  return <Icon size={size} {...props} />;
}

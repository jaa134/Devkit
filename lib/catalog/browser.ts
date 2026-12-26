import {
  CalendarClock,
  Files,
  Globe,
  Hash,
  Keyboard,
  Laptop,
  Link2,
  Monitor,
  MonitorSmartphone,
  Package,
  Server,
} from "@lucide/vue";
import { toolsFor } from "./categories";

const tool = toolsFor("browser");

export const browser = [
  tool(
    "viewport",
    "Responsive Viewport",
    "Test local HTML at phone, tablet, and desktop widths.",
    MonitorSmartphone,
    "simulator breakpoints",
  ),
  tool(
    "support",
    "Browser Compatibility",
    "Look up browser support for web platform features.",
    Globe,
    "mdn can i use",
  ),
  tool("http", "HTTP Status Codes", "Search response codes and their meanings.", Server, "reference"),
  tool("mime", "MIME Types", "Find media types by name or file extension.", Files, "reference content type"),
  tool("parseurl", "URL Parser", "Inspect a URL and edit its query parameters.", Link2, "query string"),
  tool("agent", "User Agent Parser", "Identify browser, device, and operating system hints.", Laptop, "ua"),
  tool(
    "device",
    "Screen & Device Info",
    "Check display size, pixel ratio, and media preferences.",
    Monitor,
    "viewport dpr",
  ),
  tool(
    "keyboard",
    "Keyboard Event Inspector",
    "Inspect key names, codes, and modifier states.",
    Keyboard,
    "keydown keyup",
  ),
  tool("cron", "Cron Expression Builder", "Describe a schedule and preview its next runs.", CalendarClock, "crontab"),
  tool(
    "bundle",
    "Package Size Analyzer",
    "Measure raw and gzip sizes of local build assets.",
    Package,
    "bundle weight performance javascript css",
  ),
  tool(
    "intl",
    "Number Formatter",
    "Preview localized values and copy the Intl.NumberFormat code.",
    Hash,
    "i18n currency percentage locale money",
  ),
];

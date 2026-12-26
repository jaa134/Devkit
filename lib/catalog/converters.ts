import {
  ArrowLeftRight,
  Binary,
  CaseSensitive,
  Clock3,
  FileImage,
  Fingerprint,
  Link2,
  ListOrdered,
  QrCode,
  Ruler,
  Table2,
} from "@lucide/vue";
import { toolsFor } from "./categories";

const tool = toolsFor("converters");

export const converters = [
  tool("base64", "Base64 Converter", "Encode and decode text with Base64.", Binary, "unicode utf8"),
  tool(
    "file",
    "File Converter",
    "Convert JSON, CSV, TSV, and YAML files.",
    ArrowLeftRight,
    "data spreadsheet formats excel",
  ),
  tool("units", "PX to REM", "Convert between pixels, rem, em, and points.", Ruler, "font size typography"),
  tool("qr", "QR Code Generator", "Turn a link or text into a scannable QR code.", QrCode, "url png svg"),
  tool("url", "URL Encoder", "Encode and decode URL components.", Link2, "uri percent escape"),
  tool(
    "time",
    "Timestamp Converter",
    "Convert Unix time to local and UTC dates.",
    Clock3,
    "epoch iso date milliseconds",
  ),
  tool("uuid", "UUID Generator", "Generate and copy random UUIDs in bulk.", Fingerprint, "guid v4 unique id"),
  tool("data", "File to Data URL", "Convert a file into a Base64 data URI.", FileImage, "inline image embed"),
  tool("font", "Font Converter", "Convert TTF, OTF, WOFF, and WOFF2 fonts for the web.", CaseSensitive, "typeface"),
  tool(
    "csv",
    "CSV Table Editor",
    "Edit, sort, filter, and export CSV and TSV files.",
    Table2,
    "spreadsheet rows columns excel",
  ),
  tool(
    "jsonlines",
    "JSON Lines Converter",
    "Convert between a JSON array and newline-delimited JSON.",
    ListOrdered,
    "ndjson jsonl records logs",
  ),
];

import type { InjectionKey } from "vue";
import type { ToolId } from "~~/lib/catalog";

type ToolPanel = { tab: ToolId; id: ToolId; secondary: boolean; key: string };
const panelKey: InjectionKey<ToolPanel> = Symbol("tool-panel");

// WorkspacePanels keys each panel by ID. Preserve the storage keys used by existing drafts.
export function installToolPanel(tab: ToolId, id: ToolId) {
  const secondary = id !== tab;
  provide(panelKey, { tab, id, secondary, key: secondary ? tab + "/" + id : tab });
}

export function useToolPanel() {
  const panel = inject(panelKey);
  if (!panel) throw new Error("Tool controls must be rendered inside ToolRenderer.");
  return panel;
}

import { toolsById } from "~~/lib/catalog";
import { fileTargets, textTargets } from "~~/lib/shared/transfer";

type Delivery = { id: string; files: File[]; secondary: boolean };

interface TransferContext {
  go: (dest: string) => void;
  primary: ComputedRef<string | undefined>;
  partner: Ref<string>;
  linked: Ref<boolean>;
  closeSaved: () => void;
}

export function useWorkspaceTransfers({ go, primary, partner, linked, closeSaved }: TransferContext) {
  const delivery = shallowRef<Delivery>();
  const pending = shallowRef<{ files: File[]; origin?: string; text?: string }>();
  const alongside = ref(false);

  const choices = computed(() => {
    const entry = pending.value;
    if (!entry) return [];
    const ids = entry.text === undefined ? fileTargets(entry.files) : textTargets(entry.files[0]!.name, entry.text);
    return toolsById(ids.filter((id) => id !== entry.origin));
  });

  function openFiles(files: File[]) {
    alongside.value = false;
    pending.value = { files };
  }

  function cancel() {
    if (!pending.value) return false;
    pending.value = undefined;
    return true;
  }

  function routeText(text: string, name = "snippet.txt", origin?: string) {
    closeSaved();
    alongside.value = !!primary.value;

    const file = new File([text], name, {
      type: /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text) ? "image/svg+xml" : "text/plain",
    });

    pending.value = { files: [file], origin, text };
  }

  function send(id: string, files: File[], side = false) {
    pending.value = undefined;
    const secondary = !!primary.value && id !== primary.value && side;
    linked.value = false;
    delivery.value = { id, files, secondary };
    if (secondary) partner.value = id;
    else if (id !== primary.value) go(id + "/all");
  }

  function receive(id: string) {
    if (!pending.value) return;
    send(id, pending.value.files, alongside.value || id === partner.value);
  }

  return { pending, alongside, choices, openFiles, routeText, send, receive, delivery, cancel };
}

export function useIncoming(run: (files: File[]) => unknown) {
  const {
    primary,
    transfers: { delivery },
  } = useWorkspace();

  const { id, tab, secondary } = useToolPanel();

  watch(
    delivery,
    (value) => {
      if (value?.id && value.id === id && secondary === value.secondary && (!secondary || tab === primary.value)) {
        delivery.value = undefined;
        run(value.files);
      }
    },
    { immediate: true },
  );
}

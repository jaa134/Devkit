import { message } from "~~/lib/shared/files";
import type { SchemaDraft } from "@cfworker/json-schema";

type JsonRequest =
  | { id: "schema"; value: unknown; schema: unknown; draft: SchemaDraft }
  | { id: "jsonpath"; value: unknown; expression: string; showPaths: boolean };

export function useJsonWorker(request: () => JsonRequest | undefined) {
  const result = ref(""),
    status = ref(""),
    error = ref(""),
    invalid = ref(false);

  watch(
    request,
    (payload, __, cleanup) => {
      status.value = result.value = error.value = "";
      invalid.value = false;
      if (!payload) return;
      let job: Worker | undefined;
      let timeout: ReturnType<typeof setTimeout>;

      const start = setTimeout(() => {
        try {
          job = new Worker(new URL("../../../lib/code/query.worker.ts", import.meta.url), { type: "module" });

          timeout = setTimeout(() => {
            job?.terminate();
            error.value = "Processing timed out. Simplify the expression or input.";
          }, 4000);

          job.onmessage = ({ data }) => {
            clearTimeout(timeout);
            job?.terminate();
            result.value = data.text || "";
            error.value = data.error || "";
            status.value = data.status || "";
            invalid.value = !!data.invalid;
          };

          job.postMessage(payload);
        } catch (e) {
          error.value = message(e);
        }
      }, 130);

      cleanup(() => {
        clearTimeout(start);
        clearTimeout(timeout);
        job?.terminate();
      });
    },
    { immediate: true },
  );

  return { status, result, error, invalid };
}

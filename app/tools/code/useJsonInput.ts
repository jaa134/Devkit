import { message } from "~~/lib/shared/files";

export const sampleProject =
  '{\n  "project": "Devkit",\n  "tools": [\n    { "name": "Resize", "active": true },\n    { "name": "Crop", "active": false }\n  ]\n}';

function parse(source: string) {
  try {
    return { value: JSON.parse(source) };
  } catch (e) {
    return { problem: source.trim() ? message(e) : "Enter JSON." };
  }
}

export function useJsonInput(initial: string) {
  const input = useTextInput(initial);
  const left = computed(() => parse(input.value));
  return { input, left };
}

export function useJsonPair(first: string, second: string) {
  const input = ref(first);
  const other = ref(second);

  const left = computed(() => parse(input.value)),
    right = computed(() => parse(other.value));

  useIncoming(async (files) => {
    input.value = await files[0]!.text();
    if (files[1]) other.value = await files[1].text();
  });

  return { input, other, left, right };
}

import { message } from "~~/lib/shared/files";

export function useEncoding(transform: (text: string, decode: boolean) => string) {
  const input = useTextInput("");
  const decode = ref(false);

  const result = computed(() => {
    try {
      return { text: input.value ? transform(input.value, decode.value) : "", error: "" };
    } catch (e) {
      return { text: "", error: message(e) };
    }
  });

  return { input, decode, result };
}

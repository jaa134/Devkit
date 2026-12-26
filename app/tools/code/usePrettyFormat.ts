import { prettify, type Language, type Dialect } from "~~/lib/code/pretty";

export function usePrettyFormat(input: Ref<string>, language: MaybeRef<Language>) {
  const { indent } = useWorkspace().editors;
  const spaces = ref(indent.value);
  watch(indent, (n) => (spaces.value = n));
  const compact = ref(false);
  const dialect = ref<Dialect>("sql");

  const preview = usePreview(
    input,
    () =>
      input.value.trim() ? prettify(input.value, unref(language), spaces.value, compact.value, dialect.value) : "",
    { dependencies: [() => unref(language), spaces, compact, dialect], delay: 140 },
  );

  return { ...preview, spaces, compact, dialect };
}

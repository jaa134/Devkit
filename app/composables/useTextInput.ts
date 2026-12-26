// File transfers and direct edits share the same input, including in split view.
export function useTextInput(initial: string) {
  const input = ref(initial);

  useIncoming(async ([file]) => {
    if (file) input.value = await file.text();
  });

  return input;
}

export function usePreference<T>(key: string, initial: T, validate?: (value: unknown) => boolean) {
  const value = shallowRef(initial);
  const storageKey = "devkit-" + key;

  onMounted(() => {
    try {
      const saved = localStorage.getItem(storageKey);

      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (validate ? validate(parsed) : typeof parsed === typeof initial) value.value = parsed;
      }
    } catch {
      // Continue with the default when storage is blocked or a saved value is unreadable.
    }

    watch(value, (now) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(now));
      } catch {
        // Keep this preference in memory for the current session.
      }
    });
  });

  return value;
}

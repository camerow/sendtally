import React from "react";

/** What a selected set read as when it was selected, kept while it is edited: the keypad's "Logged at". */
export function useLoggedAs(key: string | null, text: string | null): string | null {
  const [kept, setKept] = React.useState<{ key: string | null; text: string | null }>({
    key,
    text,
  });
  if (kept.key !== key) {
    setKept({ key, text });
    return text;
  }
  return kept.text;
}

import React from "react";

let lastKey = 0;
const freshKeys = (count: number): number[] => Array.from({ length: count }, () => ++lastKey);

/**
 * A stable key per typed line, so a line put in under another gets its own input, which focus can
 * move to, the rows below keep theirs, and a line dragged to a new place takes its key along.
 * Lines changed in number from outside start over.
 */
export function useLineKeys(count: number): {
  keys: number[];
  insertAfter: (at: number) => number;
  move: (from: number, to: number) => void;
} {
  const [keys, setKeys] = React.useState(() => freshKeys(count));
  if (keys.length !== count) setKeys(freshKeys(count));
  const insertAfter = (at: number): number => {
    const key = ++lastKey;
    setKeys((k) => [...k.slice(0, at + 1), key, ...k.slice(at + 1)]);
    return key;
  };
  const move = (from: number, to: number): void =>
    setKeys((k) => {
      const key = k[from];
      if (key === undefined || to < 0 || to >= k.length) return k;
      const rest = k.filter((_, n) => n !== from);
      return [...rest.slice(0, to), key, ...rest.slice(to)];
    });
  return { keys, insertAfter, move };
}

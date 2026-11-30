import { Fragment } from "react";

/**
 * Renders dictionary strings with minimal inline markup: `**bold**` and `` `code` ``.
 * `code="mono"` renders code spans as plain monospace text instead of <code> chips.
 */
export function Rich({ text, code = "tag" }: { text: string; code?: "tag" | "mono" }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        // Parts of a static string: the order never changes, so the index is a stable key.
        const key = i;
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
          return (
            <strong key={key} className="text-fg">
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
          return code === "mono" ? (
            <span key={key} className="font-mono">
              {p.slice(1, -1)}
            </span>
          ) : (
            <code key={key}>{p.slice(1, -1)}</code>
          );
        }
        return <Fragment key={key}>{p}</Fragment>;
      })}
    </>
  );
}

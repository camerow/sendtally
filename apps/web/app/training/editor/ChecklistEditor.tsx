import React from "react";
import { MAX_CHECKLIST_LINE, MAX_CHECKLIST_LINES, type Item } from "@sendtally/core/hang";
import { t } from "@sendtally/features/i18n";
import {
  useLineKeys,
  useRowDrag,
  withLineAfter,
  withLineMoved,
  withLineTyped,
  type RowBox,
} from "@sendtally/features/workouts";
import { Icon, type IconName } from "../../components/Icon";

export type ChecklistEditorProps = {
  item: Item;
  /** Applied to the item as it is when it runs, so a keystroke and an Enter in one beat both land. */
  onChange: (update: (item: Item) => Item) => void;
  onRemove: () => void;
  /** Absent for the first item. */
  onMoveUp?: () => void;
  /** Absent for the last item. */
  onMoveDown?: () => void;
};

function IconButton({
  icon,
  label,
  onClick,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
}): React.ReactElement {
  return (
    <button type="button" className="icon-button" aria-label={label} onClick={onClick}>
      <Icon name={icon} size={18} strokeWidth={2} />
    </button>
  );
}

const boxesOf = (list: HTMLElement | null): RowBox[] =>
  Array.from(list?.children ?? [], (row) =>
    row instanceof HTMLElement
      ? { top: row.offsetTop, height: row.offsetHeight }
      : { top: 0, height: 0 }
  );

/**
 * A checklist's lines typed in place: Enter adds the next line under the one typed, and a line's
 * handle drags it to a new place (or moves it a place with the arrow keys).
 */
export function ChecklistEditor({
  item,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: ChecklistEditorProps): React.ReactElement {
  const lines = item.checklist?.lines ?? [""];
  const { keys, insertAfter, move } = useLineKeys(lines.length);
  const [focusKey, setFocusKey] = React.useState<number | null>(null);
  const [handleKey, setHandleKey] = React.useState<number | null>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const moveLine = (from: number, to: number): void => {
    onChange((it) => withLineMoved(it, from, to));
    move(from, to);
  };
  const drag = useRowDrag(moveLine);
  const startY = React.useRef(0);
  React.useEffect(() => {
    if (handleKey === null) return;
    list.current?.querySelector<HTMLElement>(`[data-line-key="${handleKey}"]`)?.focus();
  }, [handleKey, keys]);
  const name = t("workouts.checklist");
  return (
    <div className="item-editor">
      <div className="item-editor-head">
        <span className="item-editor-name">{name}</span>
        {onMoveUp !== undefined && (
          <IconButton icon="moveUp" label={t("workouts.moveUp", { name })} onClick={onMoveUp} />
        )}
        {onMoveDown !== undefined && (
          <IconButton
            icon="moveDown"
            label={t("workouts.moveDown", { name })}
            onClick={onMoveDown}
          />
        )}
        <IconButton
          icon="remove"
          label={t("workouts.removeExercise", { name })}
          onClick={onRemove}
        />
      </div>
      <div ref={list} className="checklist-lines">
        {lines.map((line, i) => (
          <div
            key={keys[i]}
            className={`checklist-line${drag.held === i ? " is-held" : ""}${drag.layout !== null && drag.held !== i ? " is-shifting" : ""}`}
            style={
              drag.layout === null
                ? undefined
                : { transform: `translateY(${drag.layout.offsets[i] ?? 0}px)` }
            }
          >
            <span className="checklist-line-n">{`${i + 1}.`}</span>
            <input
              className="form-input"
              value={line}
              maxLength={MAX_CHECKLIST_LINE}
              autoFocus={keys[i] === focusKey}
              aria-label={t("workouts.checklistLine", { n: i + 1 })}
              placeholder={i === lines.length - 1 ? t("workouts.checklistLineHint") : undefined}
              onChange={(e) => {
                const text = e.target.value;
                onChange((it) => withLineTyped(it, i, text));
              }}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                if (lines.length >= MAX_CHECKLIST_LINES) return;
                onChange((it) => withLineAfter(it, i));
                setFocusKey(insertAfter(i));
              }}
            />
            {lines.length > 1 && (
              <button
                type="button"
                className="icon-button checklist-line-drag"
                data-line-key={keys[i]}
                aria-label={t("workouts.moveLine", { n: i + 1 })}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  startY.current = e.clientY;
                  drag.start(i, boxesOf(list.current));
                }}
                onPointerMove={(e) => drag.update(e.clientY - startY.current)}
                onPointerUp={drag.drop}
                onPointerCancel={drag.cancel}
                onKeyDown={(e) => {
                  const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : null;
                  if (to === null || to < 0 || to >= lines.length) return;
                  e.preventDefault();
                  moveLine(i, to);
                  setHandleKey(keys[i] ?? null);
                }}
              >
                <Icon name="drag" size={18} strokeWidth={2} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

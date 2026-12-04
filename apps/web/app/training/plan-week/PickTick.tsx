import React from "react";
import { Icon } from "../../components/Icon";

/** The tick that picks a run to reschedule with others, at the row's trailing edge. */
export function PickTick({
  name,
  picked,
  onPress,
}: {
  name: string;
  picked: boolean;
  onPress: () => void;
}): React.ReactElement {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={picked}
      aria-label={name}
      className="plan-pick"
      onClick={onPress}
    >
      <span className={picked ? "plan-pick-box plan-pick-box--on" : "plan-pick-box"}>
        {picked && <Icon name="check" size={14} strokeWidth={3} />}
      </span>
    </button>
  );
}

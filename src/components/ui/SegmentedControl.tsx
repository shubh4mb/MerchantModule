import { useEffect, useRef, type KeyboardEvent } from "react";
import ScrollRail from "../utils/ScrollRail";
import { nextIndex } from "./roving";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  disabled?: boolean;
}

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  /** Many options: scroll sideways (edge fades only when there is more) instead of wrapping into a block. */
  scrollable?: boolean;
  /** "tabs" = equal-width pill group (2–4 short options); "pills" = free-width chips. */
  variant?: "tabs" | "pills";
  disabled?: boolean;
}

/** Single-choice filter. role=radiogroup, roving tabindex, arrows/Home/End, selected option scrolls into view. */
export default function SegmentedControl<T extends string>({
  options, value, onChange, ariaLabel, scrollable = false, variant = "pills", disabled,
}: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const found = options.findIndex((o) => o.value === value);
  const idx = Math.max(0, found);

  useEffect(() => {
    if (found >= 0) refs.current[idx]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [idx, found]);

  const onKey = (e: KeyboardEvent) => {
    const n = nextIndex(e.key, idx, options.map((o) => !!o.disabled || !!disabled));
    if (n === null) return;
    e.preventDefault();
    onChange(options[n].value);
    refs.current[n]?.focus();
  };

  const items = options.map((o, i) => {
    const sel = i === found;
    return (
      <button
        key={o.value}
        ref={(el) => { refs.current[i] = el; }}
        type="button"
        role="radio"
        aria-checked={sel}
        tabIndex={i === idx ? 0 : -1}
        disabled={disabled || o.disabled}
        onClick={() => onChange(o.value)}
        className="seg__btn"
        data-selected={sel}
        data-variant={variant}
      >
        <span className="seg__label">{o.label}</span>
        {o.count !== undefined && <span className="seg__count">{o.count}</span>}
      </button>
    );
  });

  const group = (
    <div role="radiogroup" aria-label={ariaLabel} onKeyDown={onKey} className="seg" data-variant={variant} data-scroll={scrollable}>
      {items}
    </div>
  );
  return scrollable ? <ScrollRail>{group}</ScrollRail> : group;
}

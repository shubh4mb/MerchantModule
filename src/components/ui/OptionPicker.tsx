import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { nextIndex } from "./roving";

export interface PickerOption<T extends string> { value: T; label: string; hint?: string; disabled?: boolean }

interface Props<T extends string> {
  options: PickerOption<T>[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  disabled?: boolean;
  /** Shown on the button before the selected label, e.g. "Week". */
  prefix?: string;
}

const NARROW = "(max-width: 639px)";

/**
 * Themed single-select for longer lists (weeks, months). Desktop: popover listbox (scrolls, max 320px).
 * Phones: bottom sheet (.sheet-overlay) with 44px rows. Keyboard: Enter/Space/Arrows open, arrows/Home/End move,
 * Enter selects, Escape closes and returns focus. Selected row scrolls into view on open.
 */
export default function OptionPicker<T extends string>({ options, value, onChange, ariaLabel, disabled, prefix }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const sel = Math.max(0, options.findIndex((o) => o.value === value));
  const narrow = typeof window !== "undefined" && window.matchMedia(NARROW).matches;

  useEffect(() => {
    if (!open) return;
    setActive(sel);
    list.current?.focus();
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "center" });
  }, [open, sel]);

  useEffect(() => {
    if (!open || narrow) return;
    const away = (e: MouseEvent) => {
      if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open, narrow]);

  const close = () => { setOpen(false); btn.current?.focus(); };
  const pick = (i: number) => { if (!options[i].disabled) { onChange(options[i].value); close(); } };

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); return; }
    if (e.key === "Tab") { setOpen(false); return; }
    const n = nextIndex(e.key, active, options.map((o) => !!o.disabled));
    if (n === null) return;
    e.preventDefault();
    setActive(n);
    list.current?.children[n]?.scrollIntoView({ block: "nearest" });
  };

  const listbox = (
    <ul ref={list} id={id} role="listbox" tabIndex={-1} aria-label={ariaLabel} aria-activedescendant={`${id}-${active}`}
        onKeyDown={onListKey} className="picker__list">
      {options.map((o, i) => (
        <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === sel} aria-disabled={o.disabled}
            data-active={i === active} onMouseEnter={() => setActive(i)} onClick={() => pick(i)} className="picker__opt">
          <span className="picker__opt-label">{o.label}</span>
          {o.hint && <span className="picker__hint">{o.hint}</span>}
          {i === sel && <Check size={16} aria-hidden />}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="picker">
      <button ref={btn} type="button" className="picker__btn" aria-haspopup="listbox" aria-expanded={open} aria-controls={id}
              aria-label={ariaLabel} disabled={disabled} onClick={() => setOpen((o) => !o)}
              onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); } }}>
        <span className="picker__value">{prefix && <span className="picker__prefix">{prefix} </span>}{options[sel]?.label}</span>
        <ChevronDown size={16} aria-hidden className="picker__chev" data-open={open} />
      </button>
      {open && !narrow && listbox}
      {open && narrow && createPortal(
        <div className="sheet-overlay" onClick={close}>
          <div className="sheet-panel rounded-t-2xl" style={{ background: "var(--color-surface)", maxHeight: "70%" }} onClick={(e) => e.stopPropagation()}>
            <div className="picker__sheet-title">{ariaLabel}</div>
            {listbox}
          </div>
        </div>, document.body)}
    </div>
  );
}

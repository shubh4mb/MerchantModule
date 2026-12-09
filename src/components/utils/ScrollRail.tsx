import { useEffect, useRef, useState, type ReactNode } from "react";

/** Horizontal scroller: edge fades appear only on the side(s) with more content. */
export default function ScrollRail({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({
        start: el.scrollLeft <= 1,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, []);

  return (
    <div className="scroll-rail" data-start={edge.start} data-end={edge.end}>
      <div ref={ref} className={`scroll-rail__track no-scrollbar ${className}`}>{children}</div>
    </div>
  );
}

import { useEffect, useState } from "react";

export function scrollToSection(sectionId: string, offset = -110): void {
  const element = document.getElementById(sectionId);
  if (!element) return;
  const top = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY + offset,
  );
  window.scrollTo({ top, behavior: "smooth" });
}

export function useScrollSpy(
  sectionIds: readonly string[],
  enabled: boolean,
  offsetPx = 160,
): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "");

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) return;

    let frameId = 0;

    const updateActive = () => {
      frameId = 0;
      let current = sectionIds[0] ?? "";
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offsetPx) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [enabled, offsetPx, sectionIds]);

  return activeId;
}

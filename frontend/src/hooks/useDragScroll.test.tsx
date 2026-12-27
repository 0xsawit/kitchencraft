import { useRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDragScroll } from "./useDragScroll";

function DragScrollFixture({ onItemClick }: { onItemClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { events } = useDragScroll(ref);

  return (
    <div data-testid="scroller" ref={ref} {...events}>
      <button type="button" onClick={onItemClick}>
        Kategori
      </button>
    </div>
  );
}

describe("useDragScroll", () => {
  it("scrolls horizontally and suppresses click after dragging past threshold", () => {
    const onItemClick = vi.fn();
    render(<DragScrollFixture onItemClick={onItemClick} />);

    const scroller = screen.getByTestId("scroller");
    scroller.scrollLeft = 100;

    fireEvent.mouseDown(scroller, { button: 0, clientX: 200 });
    fireEvent.mouseMove(scroller, { clientX: 150 });
    fireEvent.mouseUp(scroller);

    expect(scroller.scrollLeft).toBe(150);

    fireEvent.click(screen.getByRole("button", { name: "Kategori" }));
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("allows normal click when pointer does not drag", () => {
    const onItemClick = vi.fn();
    render(<DragScrollFixture onItemClick={onItemClick} />);

    const scroller = screen.getByTestId("scroller");
    fireEvent.mouseDown(scroller, { button: 0, clientX: 200 });
    fireEvent.mouseMove(scroller, { clientX: 202 });
    fireEvent.mouseUp(scroller);

    fireEvent.click(screen.getByRole("button", { name: "Kategori" }));
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });
});

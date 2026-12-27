import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ImageForm from "./ImageForm";

describe("ImageForm", () => {
  it("does not invoke onChange on mount or when re-rendered with a new callback", () => {
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();

    const { rerender } = render(
      <ImageForm id="test-image" name="test-image" onChange={firstHandler} />,
    );
    expect(firstHandler).not.toHaveBeenCalled();

    rerender(
      <ImageForm id="test-image" name="test-image" onChange={secondHandler} />,
    );
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).not.toHaveBeenCalled();
  });

  it("calls onChange once with file and data URL when a file is selected", async () => {
    const handleChange = vi.fn();
    const { container } = render(
      <ImageForm
        id="recipe-image"
        name="recipe-image"
        onChange={handleChange}
      />,
    );

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["mock-image"], "dish.png", { type: "image/png" });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledTimes(1);
    });
    const [calledFile, calledUrl] = handleChange.mock.calls[0];
    expect(calledFile).toBe(file);
    expect(typeof calledUrl).toBe("string");
    expect(calledUrl).toMatch(/^data:image\/png;base64,/);
  });
});

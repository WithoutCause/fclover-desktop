/* Click-flow test for the popover menu (jsdom + testing-library).
   Regression test for the bug found in the screenshot round: in the old
   vanilla build the menu was closed by the very click that opened it,
   because a document-level click listener ran on the bubbled event.
   This test drives the real sequence — mousedown, then click — and
   asserts the menu stays open, an item click runs and closes it, an
   outside press closes it, and Escape closes it. */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { Menu, type MenuItemDef } from "../Menu";

function Host({ onPick }: { onPick: (k: string) => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const items: MenuItemDef[] = [
    { key: "one", label: "Item one", onClick: () => onPick("one") },
    { key: "two", label: "Item two", selected: true, onClick: () => onPick("two") }
  ];
  return (
    <div>
      <button onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}>Toggle menu</button>
      <div data-testid="outside">outside area</div>
      {anchor ? <Menu anchor={anchor} items={items} onClose={() => setAnchor(null)} /> : null}
    </div>
  );
}

describe("Menu click flow", () => {
  it("stays open after the click that opened it (old bug: closed at once)", () => {
    const onPick = vi.fn();
    render(<Host onPick={onPick} />);
    const toggle = screen.getByText("Toggle menu");
    fireEvent.mouseDown(toggle);
    fireEvent.click(toggle);
    expect(screen.getByText("Item one")).toBeTruthy();
    expect(screen.getByText("Item two")).toBeTruthy();
  });

  it("runs the item action and closes on item click", () => {
    const onPick = vi.fn();
    render(<Host onPick={onPick} />);
    const toggle = screen.getByText("Toggle menu");
    fireEvent.mouseDown(toggle);
    fireEvent.click(toggle);
    const item = screen.getByText("Item one");
    fireEvent.mouseDown(item);
    fireEvent.click(item);
    expect(onPick).toHaveBeenCalledWith("one");
    expect(screen.queryByText("Item one")).toBeNull();
  });

  it("closes on an outside mousedown", () => {
    const onPick = vi.fn();
    render(<Host onPick={onPick} />);
    const toggle = screen.getByText("Toggle menu");
    fireEvent.mouseDown(toggle);
    fireEvent.click(toggle);
    expect(screen.getByText("Item one")).toBeTruthy();
    fireEvent.mouseDown(screen.getByTestId("outside"));
    expect(screen.queryByText("Item one")).toBeNull();
  });

  it("closes on Escape", () => {
    const onPick = vi.fn();
    render(<Host onPick={onPick} />);
    const toggle = screen.getByText("Toggle menu");
    fireEvent.mouseDown(toggle);
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("Item one")).toBeNull();
  });

  it("does not close when pressing inside the menu without picking", () => {
    const onPick = vi.fn();
    render(<Host onPick={onPick} />);
    const toggle = screen.getByText("Toggle menu");
    fireEvent.mouseDown(toggle);
    fireEvent.click(toggle);
    fireEvent.mouseDown(screen.getByText("Item two"));
    expect(screen.getByText("Item one")).toBeTruthy();
  });
});

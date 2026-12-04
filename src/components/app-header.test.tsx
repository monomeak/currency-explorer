// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { AppHeader } from "./app-header";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("./theme-toggle", () => ({
  ThemeToggle: () => <button type="button">Theme</button>,
}));

describe("mobile navigation", () => {
  it("opens, closes after navigation, and responds to Escape", () => {
    render(<AppHeader />);
    const menu = screen.getByRole("button", { name: "Open menu" });
    const navigation = document.getElementById("mobile-navigation");
    if (!navigation) throw new Error("Mobile navigation missing");
    expect(navigation.hasAttribute("hidden")).toBe(true);
    fireEvent.click(menu);
    expect(navigation.hasAttribute("hidden")).toBe(false);
    expect(
      screen
        .getByRole("button", { name: "Close menu" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    fireEvent.keyDown(navigation, { key: "Escape" });
    expect(navigation.hasAttribute("hidden")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    fireEvent.click(
      within(navigation).getByRole("link", { name: "Converter" }),
    );
    expect(navigation.hasAttribute("hidden")).toBe(true);
  });
});

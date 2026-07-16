import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("App", () => {
  it("renders the workspace shell with seeded pages", async () => {
    render(<App />);
    await screen.findByDisplayValue("Home dashboard");
    expect(screen.getByRole("application", { name: "Notion Local" })).toBeInTheDocument();
    expect(screen.getAllByText("Home dashboard").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Projects").length).toBeGreaterThan(0);
  });

  it("creates a new page from the sidebar", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "New page" }));
    expect(await screen.findByDisplayValue("Untitled")).toBeInTheDocument();
  });

  it("opens search with Ctrl+K and finds block text", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByDisplayValue("Home dashboard");
    await user.keyboard("{Control>}k{/Control}");
    await user.type(screen.getByLabelText("Search"), "structured tables");
    await waitFor(() => expect(screen.getAllByText("Capture notes, plan projects, and shape structured tables locally.").length).toBeGreaterThan(0));
  });

  it("recovers from a startup storage failure instead of loading forever", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    localStorage.setItem("notion-local.force-startup-error", "1");
    render(<App />);
    expect(await screen.findByDisplayValue("Home dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Loading workspace...")).not.toBeInTheDocument();
  });
});

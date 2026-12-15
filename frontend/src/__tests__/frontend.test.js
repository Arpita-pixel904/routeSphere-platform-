import { render, screen, fireEvent } from "@testing-library/react";
import HomePage from "../app/page";

describe("RouteSphere Logistics Frontend (Assessment 01)", () => {
  test("renders Dispatcher Control view and KPI cards by default", () => {
    render(<HomePage />);
    expect(screen.getByText("RouteSphere")).toBeInTheDocument();
    expect(screen.getByText("Active Fleet")).toBeInTheDocument();
    expect(screen.getAllByText("SHP-1001").length).toBeGreaterThanOrEqual(1);
  });

  test("switches to Customer Tracking view and searches tracking code", () => {
    render(<HomePage />);
    fireEvent.click(screen.getByText("Customer Tracking"));
    expect(screen.getByText("Track Your Shipment")).toBeInTheDocument();

    const input = screen.getByLabelText("Tracking Code");
    fireEvent.change(input, { target: { value: "RS-88422-BLR" } });
    expect(screen.getByText("FreshMart Cold Chain")).toBeInTheDocument();
  });

  test("opens RouteSphere AI Copilot and answers delayed shipment queries", () => {
    render(<HomePage />);
    fireEvent.click(screen.getByText("RouteSphere AI"));
    expect(screen.getByText("RouteSphere Dispatch Copilot")).toBeInTheDocument();

    const promptInput = screen.getByPlaceholderText("Ask about delayed shipments or ETAs...");
    fireEvent.change(promptInput, { target: { value: "Show delayed shipments" } });
    fireEvent.submit(promptInput.closest("form"));

    expect(screen.getByText(/Delayed Shipment Summary/i)).toBeInTheDocument();
  });
});
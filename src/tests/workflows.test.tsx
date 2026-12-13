import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { it, expect, vi } from "vitest";
import { DataProvider } from "../data/Store";
import { PatientTable } from "../components/PatientTable";
import { Programmes } from "../pages/Programmes";
import { Monitoring } from "../pages/Monitoring";
import { Landing } from "../pages/Landing";
import { Summary } from "../pages/Demo";
import { STORAGE_KEY } from "../data/storage";
function wrap(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <DataProvider>{ui}</DataProvider>
    </MemoryRouter>,
  );
}
it("searches and filters fictional patients", () => {
  wrap(<PatientTable />);
  fireEvent.change(screen.getByLabelText("Search patients"), {
    target: { value: "PT-003" },
  });
  expect(screen.getByText("Patient 003")).toBeInTheDocument();
  expect(screen.queryByText("Patient 001")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Monitoring status"), {
    target: { value: "On track" },
  });
  expect(
    screen.getByText("No patients match these filters."),
  ).toBeInTheDocument();
});
it("creates a programme, edits tasks and assigns it to a fictional patient", () => {
  wrap(<Programmes />);
  fireEvent.click(screen.getByRole("button", { name: "Create programme" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Programme name"), {
    target: { value: "Investor demonstration" },
  });
  fireEvent.change(within(dialog).getByLabelText("Repetition target"), {
    target: { value: "12" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Add task" }));
  const names = within(dialog).getAllByLabelText("Movement name");
  fireEvent.change(names[1], { target: { value: "Second sample task" } });
  fireEvent.click(
    within(dialog).getByRole("button", { name: "Save programme" }),
  );
  expect(screen.getByText("Investor demonstration")).toBeInTheDocument();
  const card = screen.getByText("Investor demonstration").closest("article")!;
  fireEvent.click(within(card).getByRole("button", { name: "Assign" }));
  fireEvent.change(screen.getByLabelText("Fictional patient"), {
    target: { value: "PT-003" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Assign programme" }));
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
  expect(saved.programmes.at(-1).tasks).toHaveLength(2);
  expect(saved.assignments.at(-1).patientId).toBe("PT-003");
  expect(saved.assignments.at(-1).programmeId).toBe(saved.programmes.at(-1).id);
});
it("archives programmes while preserving historical assignments", () => {
  wrap(<Programmes />);
  fireEvent.click(screen.getAllByRole("button", { name: "Archive" })[0]);
  expect(
    screen.queryByText("Hand movement familiarisation"),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Show archived programmes"));
  const card = screen
    .getByText("Hand movement familiarisation")
    .closest("article")!;
  expect(within(card).getByRole("button", { name: "Assign" })).toBeDisabled();
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)!).assignments.length,
  ).toBeGreaterThan(0);
});
it("logs review duration and exports a real CSV download", () => {
  const create = vi.fn(() => "blob:test");
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }),
  );
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(() => {});
  wrap(<Monitoring />);
  fireEvent.change(screen.getByLabelText("Review duration (minutes)"), {
    target: { value: "7" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Log review" }));
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)!).reviews[0].durationMinutes,
  ).toBe(7);
  fireEvent.click(screen.getByRole("button", { name: "Export demo CSV" }));
  expect(create).toHaveBeenCalledWith(expect.any(Blob));
  expect(click).toHaveBeenCalled();
  expect(screen.getByRole("status")).toHaveTextContent("CSV exported");
});
it("landing navigation targets real routes and demo form states that nothing was sent", () => {
  wrap(<Landing />);
  expect(screen.getByRole("link", { name: "try live demo" })).toHaveAttribute(
    "href",
    "/demo",
  );
  expect(
    screen.getByRole("link", { name: "explore therapist dashboard" }),
  ).toHaveAttribute("href", "/dashboard");
  fireEvent.submit(
    screen
      .getByRole("button", { name: "Validate demo request" })
      .closest("form")!,
  );
  expect(screen.getByRole("status")).toHaveTextContent(
    "Nothing was sent or saved",
  );
});
it("shows a useful empty summary state", () => {
  wrap(<Summary />);
  expect(screen.getByText("No session yet")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open live demo" })).toHaveAttribute(
    "href",
    "/demo",
  );
});
it("saves an anonymous summary once to the designated fictional patient", async () => {
  const { useStore } = await import("../data/Store");
  const summary = {
    id: "actual-demo",
    createdAt: new Date().toISOString(),
    durationMs: 10000,
    trackedMs: 8000,
    repetitions: 2,
    repetitionTimes: [3000, 8000],
    opennessMin: 0.1,
    opennessMax: 0.9,
    averageAngles: [110, 120, 130, 140, 150],
    source: "live" as const,
    patientId: "demo-volunteer",
  };
  function Harness() {
    const store = useStore();
    return (
      <>
        <button
          onClick={() =>
            store.setSummary(summary, [{ seconds: 1, openness: 50 }])
          }
        >
          Complete test session
        </button>
        <Summary />
      </>
    );
  }
  wrap(<Harness />);
  fireEvent.click(
    screen.getByRole("button", { name: "Complete test session" }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Save summary locally" }));
  expect(
    screen.getByRole("button", { name: "Saved to Demo volunteer" }),
  ).toBeDisabled();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
  expect(
    stored.sessions.filter((s: { id: string }) => s.id === "actual-demo"),
  ).toEqual([summary]);
  expect(localStorage.getItem(STORAGE_KEY)).not.toContain('"seconds"');
});

import { it, expect, vi } from "vitest";
import { seedData } from "../data/seed";
import {
  isClinicData,
  persist,
  readData,
  clearStorage,
  STORAGE_KEY,
} from "../data/storage";
import { csv } from "../utils/export";
it("validates, saves and reloads a coherent seed dataset", () => {
  const data = seedData();
  expect(isClinicData(data)).toBe(true);
  expect(persist(data)).toBe(true);
  expect(readData().data).toEqual(data);
  expect(
    data.sessions.every((s) => data.patients.some((p) => p.id === s.patientId)),
  ).toBe(true);
});
it("recovers corrupted and incompatible stored data", () => {
  localStorage.setItem(STORAGE_KEY, "{broken");
  expect(readData().warning).toContain("could not be read");
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2 }));
  expect(readData().data.version).toBe(1);
  expect(isClinicData({ ...seedData(), sessions: [{ id: "bad" }] })).toBe(
    false,
  );
});
it("handles storage failure without crashing", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Full", "QuotaExceededError");
  });
  expect(persist(seedData())).toBe(false);
});
it("clears only Palma keys", () => {
  localStorage.setItem("another-app", "keep");
  localStorage.setItem("palma:preference", "delete");
  persist(seedData());
  expect(clearStorage()).toBe(true);
  expect(localStorage.getItem("another-app")).toBe("keep");
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  expect(localStorage.getItem("palma:preference")).toBeNull();
});
it("exports escaped CSV and neutralises formula injection", () => {
  expect(
    csv([
      ["a,b", 'say "hello"', "=SUM(A1)", 12],
      ["line\nbreak", "safe", "+42", 0],
    ]),
  ).toBe(
    '"a,b","say ""hello""","\'=SUM(A1)","12"\r\n"line\nbreak","safe","\'+42","0"',
  );
});

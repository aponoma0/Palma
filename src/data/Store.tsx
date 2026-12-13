import {
  createContext,
  useContext,
  useState,
  useRef,
  type ReactNode,
} from "react";
import type { ClinicData, SessionSummary, PlotPoint } from "../types";
import { readData, persist, clearStorage } from "./storage";
import { seedData } from "./seed";
interface Store {
  data: ClinicData;
  update: (fn: (d: ClinicData) => ClinicData) => void;
  warning: string;
  clear: () => void;
  summary: SessionSummary | null;
  plot: PlotPoint[];
  setSummary: (s: SessionSummary, p: PlotPoint[]) => void;
}
const Context = createContext<Store | null>(null);
export function DataProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readData);
  const [data, setData] = useState(initial.data);
  const currentData = useRef(initial.data);
  const [warning, setWarning] = useState(initial.warning);
  const [summary, saveSummary] = useState<SessionSummary | null>(null);
  const [plot, setPlot] = useState<PlotPoint[]>([]);
  function update(fn: (d: ClinicData) => ClinicData) {
    const next = fn(currentData.current);
    currentData.current = next;
    if (!persist(next)) {
      setWarning(
        "Local storage is unavailable or full. Changes remain in this tab only.",
      );
    }
    setData(next);
  }

  function clear() {
    const ok = clearStorage();
    currentData.current = seedData();
    setData(currentData.current);
    saveSummary(null);
    setPlot([]);
    setWarning(
      ok
        ? ""
        : "Storage could not be cleared. Check browser storage permissions.",
    );
  }
  return (
    <Context.Provider
      value={{
        data,
        update,
        warning,
        clear,
        summary,
        plot,
        setSummary: (s, p) => {
          saveSummary(s);
          setPlot(p);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing data provider");
  return value;
}

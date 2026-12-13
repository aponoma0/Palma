import { useState } from "react";
import { Plus, GripVertical, ChevronUp, ChevronDown, X } from "lucide-react";
import { useStore } from "../data/Store";
import type { Programme } from "../types";
import { Badge, Empty, Modal } from "../components/UI";
const newProgramme = (): Programme => ({
  id: crypto.randomUUID(),
  name: "",
  archived: false,
  tasks: [
    {
      id: crypto.randomUUID(),
      name: "Open and close hand",
      repetitions: 10,
      instructions: "Healthy volunteer demonstration only.",
    },
  ],
});
export function Programmes() {
  const { data, update } = useStore();
  const [editor, setEditor] = useState<Programme | null>(null),
    [showArchived, setShowArchived] = useState(false),
    [assignment, setAssignment] = useState(""),
    [patient, setPatient] = useState(""),
    [notice, setNotice] = useState("");
  const programmes = data.programmes.filter((p) => showArchived || !p.archived);
  function move(index: number, offset: number) {
    if (!editor) return;
    const tasks = [...editor.tasks];
    [tasks[index], tasks[index + offset]] = [
      tasks[index + offset],
      tasks[index],
    ];
    setEditor({ ...editor, tasks });
  }
  return (
    <>
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">Design the demonstration</span>
          <h1>programmes.</h1>
          <p>Sample movement tasks. No automatic treatment prescriptions.</p>
        </div>
        <button
          className="button dark"
          onClick={() => setEditor(newProgramme())}
        >
          <Plus size={16} />
          Create programme
        </button>
      </div>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={showArchived}
          onChange={(e) => setShowArchived(e.target.checked)}
        />
        Show archived programmes
      </label>
      <div className="programme-grid">
        {programmes.map((p) => (
          <article className="panel programme-card" key={p.id}>
            <div className="section-heading">
              <Badge>{p.archived ? "Archived" : "Demonstration"}</Badge>
              <span className="mono">
                {p.tasks.length} task{p.tasks.length !== 1 ? "s" : ""}
              </span>
            </div>
            <h2>{p.name}</h2>
            <ul className="task-list">
              {p.tasks.map((t) => (
                <li key={t.id}>
                  <strong>{t.name}</strong>
                  <span className="mono">{t.repetitions} reps</span>
                  <p>{t.instructions}</p>
                </li>
              ))}
            </ul>
            <div className="actions">
              <button
                className="button dark compact"
                disabled={p.archived}
                onClick={() => {
                  setAssignment(p.id);
                  setPatient(data.patients[0].id);
                }}
              >
                Assign
              </button>
              <button
                className="button border compact"
                onClick={() => setEditor(structuredClone(p))}
              >
                Edit
              </button>
              <button
                className="text-button"
                onClick={() => {
                  update((d) => ({
                    ...d,
                    programmes: d.programmes.map((x) =>
                      x.id === p.id ? { ...x, archived: !x.archived } : x,
                    ),
                  }));
                  setNotice(
                    p.archived
                      ? "Programme restored."
                      : "Programme archived. Historical assignments remain available.",
                  );
                }}
              >
                {p.archived ? "Restore" : "Archive"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {!programmes.length && <Empty title="No programmes to show" />}
      {editor && (
        <Modal
          title={
            data.programmes.some((p) => p.id === editor.id)
              ? "Edit programme"
              : "Create programme"
          }
          onClose={() => setEditor(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !editor.name.trim() ||
                editor.tasks.some(
                  (t) =>
                    !t.name.trim() ||
                    !Number.isInteger(t.repetitions) ||
                    t.repetitions < 1 ||
                    t.repetitions > 1000,
                )
              )
                return;
              update((d) => ({
                ...d,
                programmes: d.programmes.some((p) => p.id === editor.id)
                  ? d.programmes.map((p) => (p.id === editor.id ? editor : p))
                  : [...d.programmes, editor],
              }));
              setEditor(null);
              setNotice("Demonstration programme saved.");
            }}
          >
            <label>
              Programme name
              <input
                required
                maxLength={100}
                value={editor.name}
                onChange={(e) => setEditor({ ...editor, name: e.target.value })}
              />
            </label>
            <p className="small muted">
              Fictional instructions only. Do not enter personal or medical
              information.
            </p>
            {editor.tasks.map((t, i) => (
              <fieldset className="task-editor" key={t.id}>
                <legend>Movement task {i + 1}</legend>
                <div className="task-editor-tools">
                  <GripVertical size={16} />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Move task ${i + 1} up`}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ChevronUp size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Move task ${i + 1} down`}
                    disabled={i === editor.tasks.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ChevronDown size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove task ${i + 1}`}
                    disabled={editor.tasks.length === 1}
                    onClick={() =>
                      setEditor({
                        ...editor,
                        tasks: editor.tasks.filter((x) => x.id !== t.id),
                      })
                    }
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="form-grid">
                  <label>
                    Movement name
                    <input
                      required
                      maxLength={100}
                      value={t.name}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          tasks: editor.tasks.map((x) =>
                            x.id === t.id ? { ...x, name: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Repetition target
                    <input
                      required
                      type="number"
                      min="1"
                      max="1000"
                      step="1"
                      value={t.repetitions}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          tasks: editor.tasks.map((x) =>
                            x.id === t.id
                              ? { ...x, repetitions: Number(e.target.value) }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                </div>
                <label>
                  General demonstration instructions
                  <textarea
                    maxLength={1000}
                    rows={2}
                    value={t.instructions}
                    onChange={(e) =>
                      setEditor({
                        ...editor,
                        tasks: editor.tasks.map((x) =>
                          x.id === t.id
                            ? { ...x, instructions: e.target.value }
                            : x,
                        ),
                      })
                    }
                  />
                </label>
              </fieldset>
            ))}
            <div className="actions">
              <button
                className="button border"
                type="button"
                onClick={() =>
                  setEditor({
                    ...editor,
                    tasks: [
                      ...editor.tasks,
                      {
                        id: crypto.randomUUID(),
                        name: "",
                        repetitions: 10,
                        instructions: "",
                      },
                    ],
                  })
                }
              >
                <Plus size={16} />
                Add task
              </button>
              <button className="button dark" type="submit">
                Save programme
              </button>
            </div>
            <p className="small">
              Only open-and-close hand tracking is implemented in the live demo.
              Other task labels are documentation examples.
            </p>
          </form>
        </Modal>
      )}
      {assignment && (
        <Modal
          title="Assign demonstration programme"
          onClose={() => setAssignment("")}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update((d) => ({
                ...d,
                assignments: [
                  ...d.assignments,
                  {
                    id: crypto.randomUUID(),
                    patientId: patient,
                    programmeId: assignment,
                    assignedAt: new Date().toISOString(),
                    targetSessions: 14,
                  },
                ],
              }));
              setAssignment("");
              setNotice(
                "Programme assigned to fictional patient. Sample target: 14 sessions.",
              );
            }}
          >
            <label>
              Fictional patient
              <select
                required
                value={patient}
                onChange={(e) => setPatient(e.target.value)}
              >
                {data.patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <p>
              Creates a sample assignment with a target of 14 demonstration
              sessions.
            </p>
            <button className="button dark">Assign programme</button>
          </form>
        </Modal>
      )}
    </>
  );
}

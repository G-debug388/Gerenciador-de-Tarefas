import React, { createContext, useContext, useMemo, useReducer, useState } from "react";

const TarefasContext = createContext(null);

const estadoInicial = {
  tarefas: [],
  filtro: "todas",
};

function tarefasReducer(state, action) {
  switch (action.type) {
    case "ADD_TAREFA": {
      const titulo = (action.payload || "").trim();
      if (!titulo) return state;
      const nova = { id: Date.now(), titulo, concluida: false };
      return { ...state, tarefas: [nova, ...state.tarefas] };
    }
    case "TOGGLE_TAREFA": {
      const id = action.payload;
      const tarefas = state.tarefas.map((t) =>
        t.id === id ? { ...t, concluida: !t.concluida } : t
      );
      return { ...state, tarefas };
    }
    case "SET_FILTRO": {
      return { ...state, filtro: action.payload };
    }
    default:
      return state;
  }
}

function TarefasProvider({ children }) {
  const [state, dispatch] = useReducer(tarefasReducer, estadoInicial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <TarefasContext.Provider value={value}>{children}</TarefasContext.Provider>
  );
}

function useTarefas() {
  const ctx = useContext(TarefasContext);
  if (!ctx) throw new Error("useTarefas deve ser usado dentro de <TarefasProvider>");
  return ctx;
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    background: "#f7f7f8",
    padding: 24,
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 720,
    background: "#fff",
    borderRadius: 14,
    boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
    padding: 24,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  h1: { margin: 0, fontSize: 24 },
  addRow: {
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: 12,
    marginTop: 16,
  },
  input: {
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    outline: "none",
    fontSize: 16,
  },
  button: {
    padding: "12px 16px",
    borderRadius: 10,
    border: "1px solid #111827",
    background: "#111827",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
  },
  filters: {
    display: "flex",
    gap: 8,
    marginTop: 16,
    flexWrap: "wrap",
  },
  filterBtn(base, ativo) {
    return {
      padding: "8px 12px",
      borderRadius: 999,
      border: "1px solid " + (ativo ? "#111827" : "#e5e7eb"),
      background: ativo ? "#111827" : "#fff",
      color: ativo ? "#fff" : "#111827",
      cursor: "pointer",
      fontSize: 14,
      fontWeight: 600,
      ...base,
    };
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: "16px 0 0",
    display: "grid",
    gap: 8,
  },
  empty: {
    marginTop: 16,
    border: "1px dashed #e5e7eb",
    borderRadius: 12,
    padding: 20,
    textAlign: "center",
    color: "#6b7280",
  },
  counter: { fontSize: 14, color: "#6b7280" },
};

function AppShell() {
  const { state, dispatch } = useTarefas();
  const [texto, setTexto] = useState("");

  const total = state.tarefas.length;
  const concluidas = state.tarefas.filter((t) => t.concluida).length;
  const pendentes = total - concluidas;

  function adicionar() {
    const t = texto.trim();
    if (!t) return;
    dispatch({ type: "ADD_TAREFA", payload: t });
    setTexto("");
  }

  function onKeyDown(e) {
    if (e.key === "Enter") adicionar();
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.h1}>Gerenciador de Tarefas</h1>
          <span style={styles.counter}>
            Total: {total} • Pendentes: {pendentes} • Concluídas: {concluidas}
          </span>
        </div>

        <div style={styles.addRow}>
          <input
            style={styles.input}
            placeholder="Descreva a tarefa..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Nova tarefa"
          />
          <button style={styles.button} onClick={adicionar}>Adicionar</button>
        </div>

        <div style={styles.filters} role="tablist" aria-label="Filtros de tarefas">
          <button
            style={styles.filterBtn({}, state.filtro === "todas")}
            aria-pressed={state.filtro === "todas"}
            onClick={() => dispatch({ type: "SET_FILTRO", payload: "todas" })}
          >
            Todas
          </button>
          <button
            style={styles.filterBtn({}, state.filtro === "pendentes")}
            aria-pressed={state.filtro === "pendentes"}
            onClick={() => dispatch({ type: "SET_FILTRO", payload: "pendentes" })}
          >
            Pendentes
          </button>
          <button
            style={styles.filterBtn({}, state.filtro === "concluidas")}
            aria-pressed={state.filtro === "concluidas"}
            onClick={() => dispatch({ type: "SET_FILTRO", payload: "concluidas" })}
          >
            Concluídas
          </button>
        </div>

        <ListaDeTarefas />
      </div>
    </div>
  );
}

function ListaDeTarefas() {
  const { state } = useTarefas();

  const tarefasFiltradas = state.tarefas.filter((t) => {
    if (state.filtro === "concluidas") return t.concluida;
    if (state.filtro === "pendentes") return !t.concluida;
    return true;
  });

  if (tarefasFiltradas.length === 0) {
    return <div style={styles.empty}>Nenhuma tarefa para mostrar.</div>;
  }

  return (
    <ul style={styles.list}>
      {tarefasFiltradas.map((t) => (
        <Tarefa key={t.id} tarefa={t} />
      ))}
    </ul>
  );
}

function Tarefa({ tarefa }) {
  const { dispatch } = useTarefas();

  return (
    <li
      style={{
        padding: "12px 14px",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "#fff",
      }}
    >
      <input
        id={`tarefa-${tarefa.id}`}
        type="checkbox"
        checked={tarefa.concluida}
        onChange={() => dispatch({ type: "TOGGLE_TAREFA", payload: tarefa.id })}
      />
      <label
        htmlFor={`tarefa-${tarefa.id}`}
        style={{
          userSelect: "none",
          textDecoration: tarefa.concluida ? "line-through" : "none",
          color: tarefa.concluida ? "#6b7280" : "#111827",
          flex: 1,
          cursor: "pointer",
        }}
      >
        {tarefa.titulo}
      </label>
    </li>
  );
}

export default function App() {
  return (
    <TarefasProvider>
      <AppShell />
    </TarefasProvider>
  );
}

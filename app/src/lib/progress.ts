// Local-first progress (ADR 0002): stored in the browser, exportable as a file.
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "expedicion.progreso.v1";

export interface Progress {
  readonly coleccion: readonly string[]; // hallazgo ids whose reto was solved
  readonly vistos: readonly string[]; // hallazgo ids opened at least once
  readonly lineaResuelta: boolean;
}

const EMPTY: Progress = { coleccion: [], vistos: [], lineaResuelta: false };

function readStored(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    return isProgress(parsed) ? parsed : EMPTY;
  } catch {
    return EMPTY; // private mode or blocked storage: play without saving
  }
}

function isProgress(value: unknown): value is Progress {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate["coleccion"]) &&
    Array.isArray(candidate["vistos"]) &&
    typeof candidate["lineaResuelta"] === "boolean"
  );
}

function addUnique(list: readonly string[], id: string): readonly string[] {
  return list.includes(id) ? list : [...list, id];
}

export function useProgress() {
  // The game island renders client-only, so storage can be read during the first render.
  const [progress, setProgress] = useState<Progress>(readStored);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage unavailable: progress lives only in memory this session.
    }
  }, [progress]);

  const marcarVisto = useCallback(
    (id: string) => setProgress((p) => ({ ...p, vistos: addUnique(p.vistos, id) })),
    [],
  );
  const coleccionar = useCallback(
    (id: string) => setProgress((p) => ({ ...p, coleccion: addUnique(p.coleccion, id) })),
    [],
  );
  const resolverLinea = useCallback(() => setProgress((p) => ({ ...p, lineaResuelta: true })), []);
  const reiniciar = useCallback(() => setProgress(EMPTY), []);

  const exportar = useCallback(() => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "expedicion-progreso.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }, [progress]);

  const importar = useCallback(async (file: File) => {
    const parsed: unknown = JSON.parse(await file.text());
    if (!isProgress(parsed)) throw new Error("Archivo de progreso no válido");
    setProgress(parsed);
  }, []);

  return { progress, marcarVisto, coleccionar, resolverLinea, reiniciar, exportar, importar };
}

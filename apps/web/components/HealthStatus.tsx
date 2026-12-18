"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};
import { ApiError, fetchHealth } from "@/lib/api";

type State = { kind: "loading" } | { kind: "ok" } | { kind: "error"; message: string };

/**
 * The API's health, for the team. Visitors never see "API unavailable" (2026-12-19): in a production
 * build a failure shows nothing, label included, unless the address has ?status.
 */
export function HealthStatus({ label }: { label?: ReactNode } = {}) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal)
      .then(() => setState({ kind: "ok" }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof ApiError ? error.message : "Something went wrong.";
        setState({ kind: "error", message });
      });
    return () => controller.abort();
  }, [attempt]);

  const asked = useSyncExternalStore(
    noop,
    () => new URLSearchParams(location.search).has("status"),
    () => false,
  );
  const quiet = process.env.NODE_ENV === "production" && !asked;
  if (state.kind !== "ok" && quiet) return null;
  if (state.kind === "loading") {
    return (
      <>
        {label}
        <p role="status" className="text-muted">Checking the API…</p>
      </>
    );
  }
  if (state.kind === "ok") {
    return (
      <>
        {label}
        <p role="status" className="font-medium text-ok">
          API OK
        </p>
      </>
    );
  }
  return (
    <>
    {label}
    <div role="alert" className="space-y-2">
      <p className="font-medium text-danger">API unavailable</p>
      <p className="text-sm text-muted">{state.message}</p>
      <button
        type="button"
        onClick={() => {
          setState({ kind: "loading" });
          setAttempt((n) => n + 1);
        }}
        className="rounded-full border border-line2 px-4 py-1.5 text-sm hover:border-rose hover:text-brand-ink"
      >
        Try again
      </button>
    </div>
    </>
  );
}

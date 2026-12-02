"use client";

import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "@/components/applicants/status-badge";
import { Button, LinkButton } from "@/components/ui/button";
import { CardLink } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { inputClass } from "@/components/ui/field";
import { pageNumbers } from "@/lib/paging";

type Item = { id: number; name: string; position: string; status: string };
type Data = { items: Item[]; page: number; totalPages: number; total: number };

export function ApplicantList({ initial, hasAny }: { initial: Data; hasAny: boolean }) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState(""); // the debounced text
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Data>(initial);
  const [failed, setFailed] = useState(false);
  const first = useRef(true);

  // 300 ms after the last key; a new search starts at page 1
  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = text.trim();
      setQuery((old) => {
        if (old !== trimmed) setPage(1);
        return trimmed;
      });
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("q", query);
    fetch(`/api/applicants?${params}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("failed"))))
      .then((body: Data) => {
        setData(body);
        setFailed(false);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, [query, page]);

  const { items, totalPages } = data;
  const current = data.page;

  return (
    <>
      {hasAny && (
        <div className="mb-4">
          <label htmlFor="applicant-search" className="sr-only">
            Search by name
          </label>
          <input
            id="applicant-search"
            type="search"
            className={inputClass}
            placeholder="Search by name"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
      )}
      {failed && <p className="mb-3 text-sm text-danger">Could not load the list.</p>}
      {!hasAny ? (
        <EmptyState message="No applicants yet. Create the first one.">
          <LinkButton href="/applicants/new" variant="primary">
            New applicant
          </LinkButton>
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState message="No applicants match." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:gap-4">
          {items.map((a) => (
            <li key={a.id}>
              <CardLink href={`/applicants/${a.id}`} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-semibold text-ink">{a.name}</p>
                  <p className="truncate text-sm text-slate-600">{a.position}</p>
                </div>
                <StatusBadge status={a.status as never} />
              </CardLink>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button disabled={current <= 1} onClick={() => setPage(1)}>
            First
          </Button>
          <Button disabled={current <= 1} onClick={() => setPage(current - 1)}>
            Previous
          </Button>
          {pageNumbers(current, totalPages).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} aria-hidden className="px-1 text-slate-500">
                …
              </span>
            ) : p === current ? (
              <Button key={p} variant="primary" aria-current="page" disabled>
                {p}
              </Button>
            ) : (
              <Button key={p} onClick={() => setPage(p)}>
                {p}
              </Button>
            ),
          )}
          <Button disabled={current >= totalPages} onClick={() => setPage(current + 1)}>
            Next
          </Button>
          <Button disabled={current >= totalPages} onClick={() => setPage(totalPages)}>
            Last
          </Button>
        </nav>
      )}
    </>
  );
}

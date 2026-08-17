"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FragranceCard from "@/components/FragranceCard";

type SelectedFilters = Record<string, string[]>;

export default function ResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const data = searchParams.get("data");

  const selected: SelectedFilters = useMemo(() => {
    if (!data) {
      return {};
    }

    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }, [data]);

  const selectedValues = Object.values(selected).flat();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setApiError(false);

        const response = await axios.post(
          "http://127.0.0.1:8000/recommend",
          selected,
        );

        setResults(response.data.results ?? []);
      } catch (error) {
        console.log("API Error:", error);
        setApiError(true);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selected]);

  return (
    <main className="min-h-screen bg-[#0d0c0b] text-[#f5f1e8]">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-8 sm:px-10 lg:px-12">
        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-sm font-semibold tracking-[0.18em] transition hover:text-[#c5a46d]"
          >
            SCENTMATCH
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="border border-white/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d6d0c7] transition hover:border-[#c5a46d] hover:text-[#d9bc8a]"
          >
            Edit Preferences
          </button>
        </header>

        {/* RESULTS HEADER */}
        <section className="pt-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#c5a46d]">
                Your matches
              </p>

              <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
                Recommended for you
              </h1>
            </div>

            {!loading && !apiError && results.length > 0 && (
              <p className="text-sm text-[#817b72]">
                {results.length} fragrance
                {results.length === 1 ? "" : "s"}
              </p>
            )}
          </div>

          {/* COMPACT SELECTED FILTERS */}
          {selectedValues.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {selectedValues.map((value, index) => (
                <span
                  key={`${value}-${index}`}
                  className="border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-[#bdb7ae]"
                >
                  {value}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* RESULTS */}
        <section className="pt-8">
          {loading ? (
            <div className="border border-white/10 bg-white/[0.02] px-6 py-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#c5a46d]" />

              <p className="mt-5 text-sm text-[#aaa49a]">
                Finding your fragrance matches...
              </p>
            </div>
          ) : apiError ? (
            <div className="border border-white/10 bg-white/[0.02] px-6 py-14 text-center">
              <p className="text-xl font-medium">
                We couldn&apos;t load your recommendations.
              </p>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#817b72]">
                Make sure the FastAPI backend is running and try again.
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-7 border border-[#c5a46d] px-6 py-3 text-xs font-semibold uppercase tracking-[0.13em] text-[#d7b77f] transition hover:bg-[#c5a46d] hover:text-[#11100e]"
              >
                Try Again
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="border border-white/10 bg-white/[0.02] px-6 py-14 text-center">
              <p className="text-xl font-medium">No fragrance matches found.</p>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#817b72]">
                Try changing your preferences and search again.
              </p>

              <button
                type="button"
                onClick={() => router.push("/")}
                className="mt-7 bg-[#c5a46d] px-6 py-3 text-xs font-semibold uppercase tracking-[0.13em] text-[#11100e] transition hover:bg-[#d3b67e]"
              >
                Change Preferences
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {results.map((fragrance: any, index: number) => (
                <FragranceCard
                  key={`${fragrance.name}-${index}`}
                  rank={index + 1}
                  name={fragrance.name}
                  match={fragrance.match}
                  notes={fragrance.tags ?? []}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

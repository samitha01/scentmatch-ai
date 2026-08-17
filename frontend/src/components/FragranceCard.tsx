type FragranceCardProps = {
  rank: number;
  name: string;
  match: number;
  notes: string[];
};

export default function FragranceCard({
  rank,
  name,
  match,
  notes,
}: FragranceCardProps) {
  return (
    <article className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden border border-white/10 bg-[#141210] p-6 transition duration-300 hover:border-[#c5a46d]/50 hover:bg-[#171512]">
      {/* TOP */}
      <div>
        <div className="flex items-start justify-between gap-5">
          <p className="text-xs font-medium tracking-[0.22em] text-[#6f6961]">
            {String(rank).padStart(2, "0")}
          </p>

          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#777168]">
              Match
            </p>

            <p className="mt-1 text-2xl font-medium text-[#d2b176]">{match}%</p>
          </div>
        </div>

        {/* NAME */}
        <div className="mt-10">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c5a46d]">
            Recommended fragrance
          </p>

          <h3 className="mt-3 text-2xl font-medium leading-tight tracking-[-0.02em] text-[#f5f1e8]">
            {name}
          </h3>
        </div>

        {/* MATCH BAR */}
        <div className="mt-7">
          <div className="h-px w-full bg-white/10">
            <div
              className="h-px bg-[#c5a46d] transition-all duration-700"
              style={{ width: `${Math.min(Math.max(match, 0), 100)}%` }}
            />
          </div>
        </div>

        {/* NOTES */}
        {notes.length > 0 && (
          <div className="mt-7">
            <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-[#6f6961]">
              Matching notes & traits
            </p>

            <div className="flex flex-wrap gap-2">
              {notes.map((note) => (
                <span
                  key={note}
                  className="border border-white/10 bg-white/[0.025] px-3 py-2 text-xs text-[#bcb6ad]"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM */}
      <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
        <p className="text-xs text-[#716b63]">Based on your preferences</p>

        <span className="text-lg text-[#8d867d] transition duration-300 group-hover:translate-x-1 group-hover:text-[#c5a46d]">
          →
        </span>
      </div>
    </article>
  );
}

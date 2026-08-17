type FilterCardProps = {
  title: string;
  description: string;
};

export default function FilterCard({ title, description }: FilterCardProps) {
  return (
    <div className="rounded-xl border border-stone-700 bg-stone-800 p-4 text-left">
      <p className="text-sm font-semibold">{title}</p>

      <p className="text-xs text-stone-400">{description}</p>
    </div>
  );
}

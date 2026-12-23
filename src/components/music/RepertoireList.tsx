import { cn } from '@/lib/cn';

type RepertoireListProps = {
  songs: string[];
  className?: string;
};

/** Lista numerada del repertorio, con un ecualizador decorativo. */
export function RepertoireList({ songs, className }: RepertoireListProps) {
  return (
    <ul className={cn('grid gap-3 sm:grid-cols-2', className)}>
      {songs.map((song, index) => (
        <li
          key={song}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 transition duration-300 hover:border-gold/45 hover:bg-white/[0.055] sm:px-5"
        >
          <span
            aria-hidden="true"
            className="font-display text-3xl leading-none text-gold/65 transition-colors duration-300 group-hover:text-gold"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="flex-1 text-base font-semibold text-cream sm:text-lg">{song}</span>
          <span
            aria-hidden="true"
            className="flex h-5 items-end gap-1 text-red-bright opacity-45 transition-opacity duration-300 group-hover:opacity-100"
          >
            <span className="eq-bar h-3" />
            <span className="eq-bar h-5" />
            <span className="eq-bar h-4" />
            <span className="eq-bar h-2.5" />
          </span>
        </li>
      ))}
    </ul>
  );
}

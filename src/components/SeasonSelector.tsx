'use client';

import { ArchivedSeason } from '@/lib/types';

interface SeasonSelectorProps {
  selectedSeason: number;
  archivedSeasons: ArchivedSeason[];
  currentSeasonNumber?: number;
  onSelectSeason: (season: number) => void;
}

export default function SeasonSelector({
  selectedSeason,
  archivedSeasons,
  currentSeasonNumber = 2,
  onSelectSeason,
}: SeasonSelectorProps) {
  const pastNumbers = archivedSeasons
    .filter((s) => s.season !== currentSeasonNumber)
    .map((s) => s.season)
    .sort((a, b) => b - a);

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="season-selector"
        className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9fc6da]"
      >
        Season
      </label>
      <select
        id="season-selector"
        value={selectedSeason}
        onChange={(e) => onSelectSeason(Number(e.target.value))}
        className="rounded-md bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#031B36] outline-none transition-colors"
      >
        <option value={currentSeasonNumber}>Season {currentSeasonNumber} (Active)</option>
        {pastNumbers.map((num) => (
          <option key={num} value={num}>
            Season {num} (Archive · Read-only)
          </option>
        ))}
      </select>
    </div>
  );
}


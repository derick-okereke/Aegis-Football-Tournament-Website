import { GroupId, Player, PlayerRatings } from './types';

type RosterEntry = {
  id: string;
  name: string;
  badge: string;
  ratings: PlayerRatings;
};

// Returning players retain the exact ratings printed on their Season 1 cards.
// Deon is the same player previously listed as Boogeyman.
const roster: RosterEntry[] = [
  { id: 'airesca', name: 'Airesca', badge: 'airesca-badge.webp', ratings: { overall: 82, pac: 86, sho: 80, pas: 83, dri: 85, def: 72, phy: 79, provisional: true } },
  { id: 'batrick', name: 'Batrick', badge: 'batrick-badge.webp', ratings: { overall: 81, pac: 78, sho: 84, pas: 82, dri: 81, def: 76, phy: 83, provisional: true } },
  { id: 'deon', name: 'Deon', badge: 'deon-badge.webp', ratings: { overall: 92, pac: 91, sho: 96, pas: 91, dri: 80, def: 91, phy: 94 } },
  { id: 'dre', name: 'Dre', badge: 'dre-badge.webp', ratings: { overall: 83, pac: 84, sho: 82, pas: 81, dri: 86, def: 77, phy: 80, provisional: true } },
  { id: 'ife', name: 'Ife', badge: 'ife.jpeg', ratings: { overall: 85, pac: 87, sho: 82, pas: 86, dri: 79, def: 84, phy: 81 } },
  { id: 'james', name: 'James', badge: 'james-badge.webp', ratings: { overall: 84, pac: 82, sho: 85, pas: 83, dri: 84, def: 78, phy: 82, provisional: true } },
  { id: 'kowaki', name: 'Kowaki', badge: 'kowaki-badge.webp', ratings: { overall: 82, pac: 88, sho: 79, pas: 80, dri: 86, def: 73, phy: 77, provisional: true } },
  { id: 'lord-of-rage', name: 'Lord of Rage', badge: 'lord-of-rage.jpeg', ratings: { overall: 80, pac: 80, sho: 82, pas: 86, dri: 72, def: 79, phy: 80 } },
  { id: 'maestro', name: 'Maestro', badge: 'maestro.webp', ratings: { overall: 80, pac: 81, sho: 84, pas: 86, dri: 72, def: 72, phy: 80 } },
  { id: 'manny', name: 'Manny', badge: 'manny-badge.webp', ratings: { overall: 83, pac: 85, sho: 83, pas: 80, dri: 82, def: 77, phy: 84, provisional: true } },
  { id: 'sid', name: 'SID', badge: 'sid-badge.webp', ratings: { overall: 81, pac: 80, sho: 81, pas: 85, dri: 82, def: 76, phy: 79, provisional: true } },
  { id: 'the-duke', name: 'The Duke', badge: 'the-duke.jpeg', ratings: { overall: 87, pac: 87, sho: 82, pas: 86, dri: 84, def: 88, phy: 81 } },
  { id: 'xen', name: 'Xen', badge: 'xen.jpeg', ratings: { overall: 87, pac: 80, sho: 82, pas: 86, dri: 72, def: 79, phy: 80 } },
  { id: 'yielded', name: 'Yielded', badge: 'yielded-badge.webp', ratings: { overall: 82, pac: 84, sho: 81, pas: 82, dri: 83, def: 78, phy: 80, provisional: true } },
];

export const PLAYERS: Player[] = roster.map(({ id, name, badge, ratings }) => ({
  id,
  name,
  club: 'TBD',
  badgeAsset: `/badges/${badge}`,
  avatarAsset: `/avatars/${id}.webp`,
  cardAsset: `/avatars/${id}.webp`,
  group: 'sanctum',
  ratings,
}));

// Old saved Season 1 results may still contain these IDs. Keep read-only lookup
// entries so their names and badges remain visible until archival migration.
const LEGACY_PLAYERS: Player[] = [
  { id: 'boogeyman', name: 'Boogeyman', club: 'TBD', badgeAsset: '/badges/boogeyman.jpeg', cardAsset: '/cards/boogeyman.webp', group: 'sanctum' },
  { id: 'dark', name: 'Dark', club: 'TBD', badgeAsset: '/badges/dark.jpeg', cardAsset: '/cards/dark.webp', group: 'sanctum' },
  { id: 'oku-andy', name: 'Oku Andy', club: 'TBD', badgeAsset: '/badges/oku-andy.jpeg', cardAsset: '/cards/oku-andy.webp', group: 'apex' },
];

export const getPlayer = (id: string): Player | undefined =>
  PLAYERS.find((player) => player.id === id) ?? LEGACY_PLAYERS.find((player) => player.id === id);

export const getPlayersByGroup = (group: GroupId): Player[] =>
  PLAYERS.filter((player) => player.group === group);

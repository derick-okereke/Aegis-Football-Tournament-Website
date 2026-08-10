import { Player } from './types';

export const PLAYERS: Player[] = [
  // Group Sanctum
  {
    id: 'boogeyman',
    name: 'Boogeyman',
    club: 'TBD',
    badgeAsset: '/badges/boogeyman.jpeg',
    cardAsset: '/cards/boogeyman.png',
    group: 'sanctum',
  },
  {
    id: 'dark',
    name: 'Dark',
    club: 'TBD',
    badgeAsset: '/badges/dark.jpeg',
    cardAsset: '/cards/dark.png',
    group: 'sanctum',
  },
  {
    id: 'lord-of-rage',
    name: 'Lord of Rage',
    club: 'TBD',
    badgeAsset: '/badges/lord-of-rage.jpeg',
    cardAsset: '/cards/lord-of-rage.png',
    group: 'sanctum',
  },
  {
    id: 'maestro',
    name: 'Maestro',
    club: 'TBD',
    badgeAsset: '/badges/maestro.png',
    cardAsset: '/cards/maestro.png',
    group: 'sanctum',
  },
  // Group Apex
  {
    id: 'ife',
    name: 'Ife',
    club: 'TBD',
    badgeAsset: '/badges/ife.jpeg',
    cardAsset: '/cards/ife.png',
    group: 'apex',
  },
  {
    id: 'oku-andy',
    name: 'Oku Andy',
    club: 'TBD',
    badgeAsset: '/badges/oku-andy.jpeg',
    cardAsset: '/cards/oku-andy.png',
    group: 'apex',
  },
  {
    id: 'the-duke',
    name: 'The Duke',
    club: 'TBD',
    badgeAsset: '/badges/the-duke.jpeg',
    cardAsset: '/cards/the-duke.png',
    group: 'apex',
  },
  {
    id: 'xen',
    name: 'Xen',
    club: 'TBD',
    badgeAsset: '/badges/xen.jpeg',
    cardAsset: '/cards/xen.png',
    group: 'apex',
  },
];

export const getPlayer = (id: string): Player | undefined =>
  PLAYERS.find((p) => p.id === id);

export const getPlayersByGroup = (group: 'sanctum' | 'apex'): Player[] =>
  PLAYERS.filter((p) => p.group === group);

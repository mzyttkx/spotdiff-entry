// Level definitions: which painter, and where each difference sits
// (panel coordinates, 560x420). `r` is the click radius that counts.
import { paintHarbor, paintMarket, paintObservatory } from './paint.js';

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    blurb: 'A fishing boat, a lighthouse, and seven quiet changes.',
    paint: paintHarbor,
    timeBonus: 180,
    differences: [
      { id: 'flag', x: 371, y: 220, r: 36, label: 'The boat flag changed colour' },
      { id: 'stripe', x: 92, y: 180, r: 40, label: 'The lighthouse stripes turned purple' },
      { id: 'bird', x: 306, y: 92, r: 36, label: 'A bird flew away' },
      { id: 'crate', x: 501, y: 279, r: 38, label: 'An extra crate appeared' },
      { id: 'lamp', x: 216, y: 270, r: 34, label: 'The dock lamp went out' },
      { id: 'window', x: 244, y: 240, r: 34, label: 'A house window went dark' },
      { id: 'patch', x: 386, y: 275, r: 36, label: 'The sail gained a patch' },
    ],
  },
  {
    id: 'market',
    name: 'Market Noon',
    blurb: 'Fruit, flowers, balloons — and nine things out of place.',
    paint: paintMarket,
    timeBonus: 240,
    differences: [
      { id: 'awning', x: 110, y: 215, r: 42, label: 'The fruit stall awning turned teal' },
      { id: 'apples', x: 70, y: 270, r: 36, label: 'Three apples are missing' },
      { id: 'price', x: 73, y: 261, r: 30, label: 'The price tag went up' },
      { id: 'sign', x: 170, y: 173, r: 42, label: 'The sign lost a letter' },
      { id: 'bunting', x: 236, y: 126, r: 34, label: 'A bunting flag is gone' },
      { id: 'clock', x: 496, y: 128, r: 36, label: 'The tower clock jumped to four' },
      { id: 'pot', x: 413, y: 285, r: 38, label: 'A flower pot vanished' },
      { id: 'balloon', x: 452, y: 196, r: 38, label: 'The red balloon turned pink' },
      { id: 'cat', x: 258, y: 362, r: 42, label: 'The market cat wandered off' },
    ],
  },
  {
    id: 'observatory',
    name: 'Observatory Night',
    blurb: 'Starlight, an owl, and eleven small betrayals of the dark.',
    paint: paintObservatory,
    timeBonus: 300,
    differences: [
      { id: 'star', x: 150, y: 70, r: 36, label: 'The brightest star went out' },
      { id: 'comet', x: 420, y: 40, r: 44, label: 'A comet arrived' },
      { id: 'crater', x: 496, y: 50, r: 34, label: 'A moon crater filled in' },
      { id: 'telescope', x: 332, y: 118, r: 44, label: 'The telescope swung up' },
      { id: 'window', x: 292, y: 285, r: 34, label: 'A tower window went dark' },
      { id: 'wreath', x: 261, y: 330, r: 34, label: 'The door wreath is gone' },
      { id: 'owl', x: 76, y: 268, r: 38, label: 'The owl closed its eyes' },
      { id: 'fence', x: 470, y: 352, r: 34, label: 'A fence picket is missing' },
      { id: 'mushroom', x: 138, y: 396, r: 34, label: 'A mushroom disappeared' },
      { id: 'lantern', x: 338, y: 389, r: 34, label: 'A lantern burns blue now' },
      { id: 'firefly', x: 402, y: 300, r: 34, label: 'A firefly blinked out' },
    ],
  },
];

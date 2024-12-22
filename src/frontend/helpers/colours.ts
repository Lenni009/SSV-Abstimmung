import { getRndInteger } from './random';
import { maxColourValue, minColourValue } from '@/frontend/variables/colour';

export function getRandomColour() {
  const rgb = Array.from({ length: 3 }, () => getRndInteger(minColourValue, maxColourValue));
  const hexCode = rgb.map((colour) => colour.toString(16)).join('');
  return `#${hexCode}`;
}

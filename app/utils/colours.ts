import { baseHueValue, lightness, maxHueValue, saturation } from '~/variables/colour';

export function getChartColours(amountOfColours: number) {
  const spaceBetweenColours = maxHueValue / amountOfColours;

  // get hue between 0 and maxColourValue with 0 being baseHueValue
  const colours = Array.from(
    { length: amountOfColours },
    (_v, index) => `hsl(${(index * spaceBetweenColours + baseHueValue) % maxHueValue}, ${saturation}%, ${lightness}%)`,
  );
  return colours;
}

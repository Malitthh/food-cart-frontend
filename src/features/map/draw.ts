import { LngLatBounds, Map as MapView, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';
import type { MapPlace } from './places-map';

const STYLES = 'https://tiles.openfreemap.org/styles';
const ICONS = { warehouse: 'warehouse', farm: 'barn', home: 'home' } as const;
/** Closer than this, one lonely place would fill the map with a single street. */
const CLOSEST = 12;

setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);

const isDark = () => {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

/** Looks only. The names stand in the list beside the map, where everybody can read them. */
function makePin({ kind, name, number }: MapPlace) {
  const pin = document.createElement('div');
  pin.className = `map-pin map-pin-${kind}`;
  pin.title = name;
  if (number === undefined) {
    pin.innerHTML = `<svg width="18" height="18" fill="currentColor"><use href="/icons.svg#${ICONS[kind]}"/></svg>`;
  } else pin.textContent = String(number);
  return pin;
}

/** A map cannot read `light-dark(...)`, so the browser works out the colour of the role first. */
function roleColour(box: HTMLElement) {
  const probe = document.createElement('span');
  probe.className = 'text-primary';
  box.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

function drawLine(map: MapView, places: MapPlace[], colour: string) {
  const coordinates = places.map(({ lng, lat }) => [lng, lat]);
  map.addSource('order', {
    type: 'geojson',
    data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } },
  });
  map.addLayer({
    id: 'order',
    type: 'line',
    source: 'order',
    paint: { 'line-color': colour, 'line-width': 2.5, 'line-dasharray': [2, 1.6] },
  });
}

type Look = { label: string; isRoute?: boolean };

/** Draws the places and gives back a function that takes the map away. Fails when the map cannot load. */
export async function drawMap(box: HTMLElement, places: MapPlace[], { label, isRoute }: Look) {
  const bounds = new LngLatBounds();
  for (const { lng, lat } of places) bounds.extend([lng, lat]);
  const map = new MapView({
    container: box,
    style: `${STYLES}/${isDark() ? 'dark' : 'positron'}`,
    bounds,
    fitBoundsOptions: { padding: 56, maxZoom: CLOSEST },
    // The page scrolls, not the map, until somebody clearly wants the map.
    cooperativeGestures: true,
    locale: { 'Map.Title': `${label}, on a map` },
    attributionControl: { compact: false },
  });
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  for (const place of places) {
    new Marker({ element: makePin(place) }).setLngLat([place.lng, place.lat]).addTo(map);
  }
  try {
    await new Promise((resolve, reject) => {
      map.once('load', resolve);
      map.once('error', ({ error }) => reject(error));
    });
  } catch (error) {
    map.remove();
    throw error;
  }
  if (isRoute) drawLine(map, places, roleColour(box));
  return () => map.remove();
}

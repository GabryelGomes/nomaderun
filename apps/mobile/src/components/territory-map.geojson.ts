/**
 * GeoJSON das camadas do mapa (MapLibre): o mapa da web e o mapa do Android sem Google (WebView) desenham a mesma
 * coisa a partir daqui. Só dados, sem `window` nem `maplibre-gl`.
 */
import type { LatLng } from '@/domain/types';

import { circleRing, HEAT_RINGS, heatColor, mapLayers } from './territory-map.layers';
import type { TerritoryMapProps } from './territory-map.types';

const ring = (r: LatLng[]) => [...r.map((p) => [p.lng, p.lat]), [r[0].lng, r[0].lat]];
const polygon = (rings: LatLng[][], properties: Record<string, unknown>): GeoJSON.Feature => ({
  type: 'Feature',
  properties,
  geometry: { type: 'Polygon', coordinates: rings.map(ring) },
});
export const collection = (features: GeoJSON.Feature[]): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features });

/** The same layers as the native map, as GeoJSON sources (zones and static overlays; the route and points are separate). */
export function sources(props: Pick<TerritoryMapProps, 'zones' | 'myFaction' | 'onlyMine' | 'explored' | 'circles' | 'invalidPaths' | 'heat' | 'dimTerritory'>) {
  const l = mapLayers(props);
  return {
    // Mesmo desenho do nativo: 3 anéis suaves por zona quente, nunca o hexágono (RF-013).
    heat: collection(
      (props.heat ?? []).flatMap((h) =>
        HEAT_RINGS.map(([radius, opacity]) => polygon([circleRing(h.center, radius, 32)], { color: heatColor(h.weight), opacity: opacity * h.weight })),
      ),
    ),
    regions: collection(l.regions.map((r) => polygon(r.rings, { color: r.color, opacity: r.opacity, edge: r.edge }))),
    contested: collection(l.contested.map((c) => polygon([c.ring], { color: c.color }))),
    blocked: collection(l.blocked.map((rings) => polygon(rings, {}))),
    explored: collection(l.explored.map((rings) => polygon(rings, {}))),
    circles: collection((props.circles ?? []).map((c) => polygon([circleRing(c.center, c.radius)], {}))),
    invalid: collection(
      (props.invalidPaths ?? [])
        .filter((p) => p.length > 1)
        .map((p): GeoJSON.Feature => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p.map((q) => [q.lng, q.lat]) } })),
    ),
  };
}


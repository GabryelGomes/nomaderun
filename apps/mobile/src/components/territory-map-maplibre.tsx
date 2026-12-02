import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { zoneOf } from '@/domain/grid';
import { palette } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { sources } from './territory-map.geojson';
import type { TerritoryMapProps } from './territory-map.types';

/** Versão 4 (UMD, um arquivo só com o worker embutido): a 6 da web é só ESM com worker separado, ruim numa WebView. */
const MAPLIBRE = 'https://unpkg.com/maplibre-gl@4.7.1/dist';
const MAPLIBRE_ALT = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist';
const STYLE_URL = { light: 'https://tiles.openfreemap.org/styles/positron', dark: 'https://tiles.openfreemap.org/styles/dark' };

/**
 * Página do mapa: MapLibre GL JS com o OpenFreeMap (sem chave), as mesmas camadas do mapa da web. Recebe os dados
 * por `window.__nr(payload)` e devolve toques e a área visível por `postMessage`.
 */
export function mapHtml(opts: { night: boolean; center: [number, number]; zoom: number; interactive: boolean }) {
  const bg = opts.night ? palette.night : palette.bg;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="${MAPLIBRE}/maplibre-gl.css" onerror="this.href='${MAPLIBRE_ALT}/maplibre-gl.css'">
<style>html,body,#m{margin:0;padding:0;width:100%;height:100%;background:${bg}}</style></head><body><div id="m"></div>
<script>
function __nrBoot(){
  var post = function(m){ window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var pending = null, ready = false, map;
  var empty = {type:'FeatureCollection',features:[]};
  function apply(p){
    if(!ready){ pending = p; return; }
    if(p.sources){ for (var id in p.sources){ var s = map.getSource(id); if(s) s.setData(p.sources[id]); } }
    if(p.path){ map.getSource('path').setData(p.path); if(p.pathColor) map.setPaintProperty('path-line','line-color',p.pathColor); }
    if(p.points){ map.getSource('points').setData(p.points); }
    if(p.controlsBottom !== undefined){ document.querySelectorAll('.maplibregl-ctrl-bottom-right,.maplibregl-ctrl-bottom-left').forEach(function(e){ e.style.bottom = p.controlsBottom + 'px'; }); }
    if(p.flyTo){ map.easeTo({center:p.flyTo, duration:450}); }
  }
  window.__nr = apply;
  function start(style){
    map = new maplibregl.Map({container:'m', style:style, center:${JSON.stringify(opts.center)}, zoom:${opts.zoom}, attributionControl:{compact:true}, interactive:${opts.interactive}});
    map.on('load', function(){
      ['heat','explored','blocked','regions','contested','circles','invalid','path','points'].forEach(function(id){ map.addSource(id,{type:'geojson',data:empty}); });
      map.addLayer({id:'heat-fill',type:'fill',source:'heat',paint:{'fill-color':['get','color'],'fill-opacity':['get','opacity']}});
      map.addLayer({id:'explored-fill',type:'fill',source:'explored',paint:{'fill-color':'${palette.orange}','fill-opacity':0.22}});
      map.addLayer({id:'explored-edge',type:'line',source:'explored',paint:{'line-color':'${palette.orange}','line-opacity':0.7,'line-width':1.5}});
      map.addLayer({id:'blocked-fill',type:'fill',source:'blocked',paint:{'fill-color':'${palette.ink2}','fill-opacity':0.18}});
      map.addLayer({id:'blocked-edge',type:'line',source:'blocked',paint:{'line-color':'${palette.ink3}','line-width':1,'line-dasharray':[2,2]}});
      map.addLayer({id:'region-fill',type:'fill',source:'regions',paint:{'fill-color':['get','color'],'fill-opacity':['get','opacity']}});
      map.addLayer({id:'region-halo',type:'line',source:'regions',layout:{'line-join':'round'},paint:{'line-color':'#FFFFFF','line-opacity':['*',0.9,['get','edge']],'line-width':4.5}});
      map.addLayer({id:'region-edge',type:'line',source:'regions',layout:{'line-join':'round'},paint:{'line-color':['get','color'],'line-opacity':['get','edge'],'line-width':2}});
      map.addLayer({id:'contested-fill',type:'fill',source:'contested',paint:{'fill-color':['get','color'],'fill-opacity':0.16}});
      map.addLayer({id:'contested-edge',type:'line',source:'contested',paint:{'line-color':['get','color'],'line-width':3,'line-dasharray':[2.2,1.6]}});
      map.addLayer({id:'circles-fill',type:'fill',source:'circles',paint:{'fill-color':'${palette.ink2}','fill-opacity':0.18}});
      map.addLayer({id:'circles-edge',type:'line',source:'circles',paint:{'line-color':'${palette.ink2}','line-width':1.5}});
      map.addLayer({id:'path-casing',type:'line',source:'path',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'${palette.white}','line-width':8}});
      map.addLayer({id:'path-line',type:'line',source:'path',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'${palette.orange}','line-width':5}});
      map.addLayer({id:'invalid-line',type:'line',source:'invalid',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'${palette.ink3}','line-width':5}});
      map.addLayer({id:'chests',type:'circle',source:'points',filter:['==',['get','kind'],'chest'],paint:{'circle-radius':['case',['==',['get','rarity'],'lendario'],9,6],'circle-color':['case',['==',['get','rarity'],'comum'],'${palette.white}','${palette.warning}'],'circle-stroke-color':'${palette.ink}','circle-stroke-width':2.5}});
      map.addLayer({id:'user-halo',type:'circle',source:'points',filter:['==',['get','kind'],'user'],paint:{'circle-radius':17,'circle-color':'rgba(255,90,31,0.18)'}});
      map.addLayer({id:'user-dot',type:'circle',source:'points',filter:['==',['get','kind'],'user'],paint:{'circle-radius':7.5,'circle-color':'${palette.orange}','circle-stroke-color':'${palette.white}','circle-stroke-width':3}});
      map.on('click', function(e){ post({type:'press', lat:e.lngLat.lat, lng:e.lngLat.lng}); });
      var report = function(){ var b = map.getBounds(); post({type:'bounds', minLng:b.getWest(), minLat:b.getSouth(), maxLng:b.getEast(), maxLat:b.getNorth()}); };
      map.on('moveend', report);
      ready = true; report();
      if(pending){ var p = pending; pending = null; apply(p); }
      post({type:'ready'});
    });
  }
  var url = '${opts.night ? STYLE_URL.dark : STYLE_URL.light}';
  var fallback = {version:8,sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':'${bg}'}}]};
  var done = false; var t = setTimeout(function(){ if(!done){ done = true; start(fallback); } }, 5000);
  fetch(url).then(function(r){ if(done) return; done = true; clearTimeout(t); start(r.ok ? url : fallback); }).catch(function(){ if(done) return; done = true; clearTimeout(t); start(fallback); });
}
// MapLibre de um CDN; se ele falhar, de outro.
(function load(urls){
  var s = document.createElement('script'); s.src = urls[0] + '/maplibre-gl.js';
  s.onload = __nrBoot;
  s.onerror = function(){ if (urls.length > 1) load(urls.slice(1)); else window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({type:'error'})); };
  document.body.appendChild(s);
})(['${MAPLIBRE}', '${MAPLIBRE_ALT}']);
</script></body></html>`;
}

/**
 * Mapa do Android sem a chave do Google Maps (APK de teste): o mesmo MapLibre + OpenFreeMap da web, dentro de uma
 * WebView. Mesmas props do mapa nativo; o toque vira a zona sob o dedo (mesma regra do servidor).
 */
export default function TerritoryMapMapLibre(props: TerritoryMapProps) {
  const { center, span = 1800, interactive = true, style, zones, myFaction, onlyMine, explored, heat, dimTerritory, circles, invalidPaths, path, pathVersion, pathColor = palette.orange, chests, user, followUser, focus, controlsBottom } = props;
  const night = useTheme().scheme === 'dark';
  const web = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  // A página é montada uma vez (centro e zoom iniciais); os dados chegam pelos efeitos abaixo.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const page = useMemo(() => mapHtml({ night, center: [center.lng, center.lat], zoom: Math.log2((40_075_016 * Math.cos((center.lat * Math.PI) / 180)) / span) - 0.6, interactive }), [night]);

  const send = (payload: object) => web.current?.injectJavaScript(`window.__nr && window.__nr(${JSON.stringify(payload)}); true;`);

  useEffect(() => {
    if (ready) send({ sources: sources({ zones, myFaction, onlyMine, explored, heat, dimTerritory, circles, invalidPaths }) });
  }, [ready, zones, myFaction, onlyMine, explored, heat, dimTerritory, circles, invalidPaths]);

  const routeVersion = pathVersion ?? path?.length ?? 0;
  useEffect(() => {
    if (!ready) return;
    send({ path: { type: 'FeatureCollection', features: path && path.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path.map((p) => [p.lng, p.lat]) } }] : [] }, pathColor });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeVersion, pathColor]);

  useEffect(() => {
    if (!ready) return;
    const features = [
      ...(chests ?? []).map((c) => ({ type: 'Feature', properties: { kind: 'chest', rarity: c.rarity }, geometry: { type: 'Point', coordinates: [c.position.lng, c.position.lat] } })),
      ...(user ? [{ type: 'Feature', properties: { kind: 'user' }, geometry: { type: 'Point', coordinates: [user.lng, user.lat] } }] : []),
    ];
    send({ points: { type: 'FeatureCollection', features }, ...(followUser && user ? { flyTo: [user.lng, user.lat] } : {}) });
  }, [ready, chests, user, followUser]);

  useEffect(() => {
    if (ready && focus) send({ flyTo: [focus.lng, focus.lat] });
  }, [ready, focus]);

  useEffect(() => {
    if (ready && controlsBottom !== undefined) send({ controlsBottom });
  }, [ready, controlsBottom]);

  const onMessage = (e: WebViewMessageEvent) => {
    let m: { type?: string; lat?: number; lng?: number; minLng?: number; minLat?: number; maxLng?: number; maxLat?: number };
    try {
      m = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    const p = latest.current;
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'press' && typeof m.lat === 'number' && typeof m.lng === 'number') {
      p.onMapPress?.({ lat: m.lat, lng: m.lng });
      const id = zoneOf({ lat: m.lat, lng: m.lng });
      if (p.onZonePress && p.zones.some((z) => z.id === id)) p.onZonePress(id);
    } else if (m.type === 'bounds' && [m.minLng, m.minLat, m.maxLng, m.maxLat].every((v) => typeof v === 'number')) {
      p.onRegionChange?.({ minLng: m.minLng!, minLat: m.minLat!, maxLng: m.maxLng!, maxLat: m.maxLat! });
    }
  };

  return (
    <View style={[{ flex: 1, backgroundColor: night ? palette.night : palette.bg }, style]}>
      <WebView
        ref={web}
        source={{ html: page, baseUrl: 'https://nomaderun.local/' }}
        originWhitelist={['*']}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        style={{ flex: 1, backgroundColor: 'transparent' }}
      />
    </View>
  );
}

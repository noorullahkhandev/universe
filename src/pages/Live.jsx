import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip, ZoomControl, useMap } from 'react-leaflet';
import { ArrowUpRight, Crosshair, LocateFixed, Radio, Satellite as SatelliteIcon } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import EarthFeed from '../components/live/EarthFeed';
import ObservationPanel from '../components/live/ObservationPanel';
import NasaEyes from '../components/live/NasaEyes';
import { loadSatellitePositions } from '../lib/publicFeeds';
import { media } from '../data/media';

const refreshMs = 15_000;
const mapTileUrl = import.meta.env.VITE_MAP_TILE_URL;
const mapTileAttribution = import.meta.env.VITE_MAP_TILE_ATTRIBUTION;
const mapTilesConfigured = Boolean(mapTileUrl && mapTileAttribution);

function MapFocus({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.latitude, target.longitude], target.zoom || 3, { duration: 0.8 });
  }, [target, map]);
  return null;
}

function groundDistance(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const deltaLat = radians(second.latitude - first.latitude);
  const deltaLon = radians(second.longitude - first.longitude);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) * Math.sin(deltaLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export default function Live() {
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(25544);
  const [focus, setFocus] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(true);
  const [retryToken, setRetryToken] = useState(0);
  const initialFocus = useRef(false);
  const usingFallback = data?.fallback || data?.source === 'Where the ISS at';

  useEffect(() => {
    let active = true;
    let controller = null;
    let timer = null;
    const load = async () => {
      controller?.abort();
      const requestController = new AbortController();
      controller = requestController;
      setRefreshing(true);
      try {
        const result = await loadSatellitePositions(selectedId, requestController.signal);
        if (!active || requestController.signal.aborted) return;
        setData(result); setError(''); setSelectedId(result.selectedId);
        if (!initialFocus.current) {
          const first = result.satellites.find((item) => item.id === result.selectedId);
          if (first) { setFocus({ latitude: first.latitude, longitude: first.longitude, zoom: 2 }); initialFocus.current = true; }
        }
      } catch (issue) {
        if (active && !requestController.signal.aborted) { setError(issue.message); setData(null); }
      } finally {
        if (active && !requestController.signal.aborted) {
          setRefreshing(false);
          timer = window.setTimeout(load, refreshMs);
        }
      }
    };
    load();
    return () => { active = false; controller?.abort(); window.clearTimeout(timer); };
  }, [selectedId, retryToken]);

  const selected = data?.satellites?.find((item) => item.id === selectedId) || data?.satellites?.[0];
  const selectSatellite = (item) => {
    setSelectedId(item.id);
    setFocus({ latitude: item.latitude, longitude: item.longitude, zoom: 2 });
  };
  const locate = () => {
    setLocationError('');
    if (!navigator.geolocation) { setLocationError('Your browser does not support location access.'); return; }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const location = { latitude: coords.latitude, longitude: coords.longitude };
      setUserLocation(location);
      setFocus({ ...location, zoom: 4 });
    }, () => setLocationError('Location access was denied or unavailable. The map still works without it.'), {
      enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000,
    });
  };
  const date = data?.asOf ? new Date(data.asOf) : null;
  const updatedUtc = date ? date.toLocaleTimeString('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';

  return <>
    <PageHeader eyebrow="EARTH / IN MOTION" title="Live orbit." description="Follow estimated satellite positions over Earth, then look back at our world through the latest available satellite imagery." image={media.hero} imagePosition="70% center" breadcrumb="Live tracking" className="live-page-hero" />
    <section className="section-space live-tracker-section"><div className="container">
      <div className="live-tracker-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> LIVE LOCATION MAP</span><h2>Where are they now?</h2><p>Follow orbital estimates refreshed about every 15 seconds. Select a spacecraft to explore its path and location.</p></div><div className="live-clock"><span className="live-pulse" />{date ? `ESTIMATE / ${updatedUtc} UTC` : 'CONNECTING TO ORBITAL DATA'}</div></div>
      {error && <div className="live-error"><EmptyState title="Tracking is temporarily unavailable" description={error} action={<button type="button" className="button button-primary" onClick={() => setRetryToken((value) => value + 1)}>Try again</button>} /><p>No positions are shown when current orbit data cannot be verified.</p></div>}
      {!error && <div className="live-tracker-layout"><div className="live-map-shell" role="region" aria-label="Interactive satellite location map">
        {mapTilesConfigured ? <MapContainer center={[12, 0]} zoom={2} minZoom={2} maxZoom={8} zoomControl={false} scrollWheelZoom={false} worldCopyJump className="live-leaflet-map" aria-label="Interactive world map of estimated satellite positions">
          <TileLayer attribution={mapTileAttribution} url={mapTileUrl} />
          <ZoomControl position="bottomright" />
          <MapFocus target={focus} />
          {data?.track?.map((segment, index) => <Polyline key={`orbit-${index}`} positions={segment} pathOptions={{ color: '#c8f489', weight: 2, opacity: 0.68, dashArray: '5 8' }} />)}
          {data?.satellites?.map((item) => <CircleMarker key={item.id} center={[item.latitude, item.longitude]} radius={selected?.id === item.id ? 11 : 7} pathOptions={{ color: selected?.id === item.id ? '#d6f9a3' : '#a5d3e4', weight: 2, fillColor: selected?.id === item.id ? '#c8f489' : '#83bfd5', fillOpacity: .9 }} eventHandlers={{ click: () => selectSatellite(item) }}>
            {selected?.id === item.id && <Tooltip permanent direction="top" offset={[0, -14]} className="live-map-tooltip">{item.name}</Tooltip>}
          </CircleMarker>)}
          {userLocation && <CircleMarker center={[userLocation.latitude, userLocation.longitude]} radius={6} pathOptions={{ color: '#fff', weight: 2, fillColor: '#83baf7', fillOpacity: 1 }}><Tooltip direction="top">Your approximate location</Tooltip></CircleMarker>}
        </MapContainer> : <div className="live-map-loading" role="status"><SatelliteIcon size={25} /><span>Map tiles are not configured. Set VITE_MAP_TILE_URL and VITE_MAP_TILE_ATTRIBUTION in .env.</span></div>}
        {!data && <div className="live-map-loading" role="status"><SatelliteIcon size={25} /><span>{refreshing ? 'Loading current orbital positions...' : 'Waiting for satellite data...'}</span></div>}
        <div className="live-map-actions"><button type="button" onClick={locate}><LocateFixed size={16} /> Use my location</button>{userLocation && <button type="button" onClick={() => { setUserLocation(null); setLocationError(''); }}>Clear location</button>}</div>
      </div><aside className="live-side-panel"><div className="live-side-top"><span className="small-label">TRACKED OBJECTS / {data?.satellites?.length || 0}</span><span>{usingFallback ? 'Public ISS fallback' : refreshing ? 'Updating...' : 'Refreshing every 15s'}</span></div>
        {selected && <div className="live-selected"><span className="live-selected-type"><Radio size={14} /> {selected.category}</span><h3>{selected.name}</h3><p>Catalog no. {selected.id} / {selected.method}</p><dl><div><dt>Latitude</dt><dd>{selected.latitude.toFixed(2)}°</dd></div><div><dt>Longitude</dt><dd>{selected.longitude.toFixed(2)}°</dd></div><div><dt>Altitude</dt><dd>{Math.round(selected.altitudeKm).toLocaleString()} km</dd></div><div><dt>Orbital speed</dt><dd>{Math.round(selected.velocityKmh).toLocaleString()} km/h</dd></div></dl>{userLocation && <p className="live-ground-distance">Ground distance from your location to the satellite's point below: {Math.round(groundDistance(userLocation, selected)).toLocaleString()} km</p>}<p className="live-epoch">{selected.method === 'SGP4 orbital estimate' ? 'Elements epoch' : 'Position timestamp'}: {new Date(selected.epoch).toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' })} UTC{selected.elementAgeHours !== undefined && ` / ${selected.elementAgeHours}h old`}</p></div>}
        <div className="live-satellite-list">{data?.satellites?.map((item) => <button type="button" key={item.id} aria-pressed={selected?.id === item.id} className={selected?.id === item.id ? 'active' : ''} onClick={() => selectSatellite(item)}><span className="live-list-dot" /><span><strong>{item.name}</strong><small>{item.category}</small></span><Crosshair size={17} /></button>)}</div>
      </aside></div>}
      {locationError && <p className="action-error" role="alert">{locationError}</p>}
      {usingFallback && <div className="live-fallback-notice"><strong>Why is only the ISS shown?</strong><p>The full tracking API is not connected. Run <code>npm run dev:full</code> with MongoDB, or deploy Express and set <code>VITE_API_URL</code> to its <code>/api</code> address. The public ISS feed is still live.</p></div>}
      {data?.warnings?.length > 0 && <p className="live-warning">{data.warnings.join(' ')} Only spacecraft with usable current positions are displayed.</p>}
      <div className="live-source-note"><p>{data?.note || 'Satellite positions are estimates, not a continuous spacecraft camera feed. No position is fabricated when data is unavailable.'}</p><a href={data?.sourceUrl || 'https://celestrak.org/NORAD/elements/'} target="_blank" rel="noopener noreferrer">Source: {data?.source || 'CelesTrak'} <ArrowUpRight size={14} /></a></div>
    </div></section>
    <NasaEyes />
    <EarthFeed />
    <ObservationPanel eyebrow="BEYOND EARTH" title="The rest of the universe is observed, not streamed." description="Spacecraft and telescopes do not provide continuous live pictures of every planet, moon, star, or black hole. Explore their actual dated NASA archive observations instead." initialQuery="Mars" options={['Mars', 'Jupiter', 'Europa', 'Sun', 'black hole', 'Andromeda galaxy']} />
  </>;
}
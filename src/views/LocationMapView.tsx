import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMapsLibrary,
  useMap,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Search,
  Layers,
  Crosshair,
  RotateCcw,
  School,
  Building2,
  Landmark,
  AlertCircle,
  Loader2,
  Phone,
  Clock,
} from 'lucide-react';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const CATEGORY_FILTERS = [
  { id: 'school', label: 'Maktablar', query: "maktab Oltinko'l Andijon", icon: School },
  { id: 'education', label: 'O‘quv markazlar', query: "o'quv markaz IT Oltinko'l Andijon", icon: Building2 },
  { id: 'landmark', label: 'Muhim joylar', query: "markaz hokimiyat Oltinko'l Andijon", icon: Landmark },
];

interface ResolvedPlace {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number | null;
  googleMapsURI?: string | null;
  isMain?: boolean;
}

interface PlaceSearchItem {
  id?: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: {
    lat: () => number;
    lng: () => number;
  } | null;
  rating?: number | null;
  googleMapsURI?: string | null;
}

interface PlaceSearchResponse {
  places?: PlaceSearchItem[];
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const PlaceMarker: React.FC<{
  place: ResolvedPlace;
  isSelected: boolean;
  onSelect: (p: ResolvedPlace) => void;
  onClose: () => void;
}> = ({ place, isSelected, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        title={place.name}
        zIndex={place.isMain ? 100 : isSelected ? 50 : 10}
        onClick={() => onSelect(place)}
      >
        {place.isMain ? (
          <Pin
            background="#06b6d4"
            borderColor="#0e7490"
            glyphColor="#020617"
            scale={1.35}
          />
        ) : (
          <Pin
            background={isSelected ? '#f59e0b' : '#4f46e5'}
            borderColor={isSelected ? '#b45309' : '#312e81'}
            glyphColor="#ffffff"
            scale={isSelected ? 1.18 : 0.95}
          />
        )}
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={onClose}
        >
          <div className="text-slate-900 p-1 space-y-1.5 min-w-[180px]">
            <div className="font-bold text-sm leading-snug">
              {place.isMain ? 'CAMPUS AI ACADEMY · Oltinko‘l' : place.name}
            </div>
            {place.address && (
              <div className="text-xs text-slate-600 leading-snug">{place.address}</div>
            )}
            {typeof place.rating === 'number' && (
              <div className="text-xs font-semibold text-amber-700 tabular-nums">
                Reyting: {place.rating.toFixed(1)} / 5
              </div>
            )}
            <a
              href={
                place.googleMapsURI ||
                `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline pt-0.5"
            >
              <span>Google Maps da ochish</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const OltinkolMapInner: React.FC = () => {
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const map = useMap();

  const [mainCenter, setMainCenter] = useState<ResolvedPlace | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<ResolvedPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<ResolvedPlace | null>(null);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loadingMain, setLoadingMain] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const mainLoadedRef = useRef(false);
  const lastSearchKeyRef = useRef('');

  // Load Oltinko'l tumani, Andijon viloyati dynamically from Places API (New)
  useEffect(() => {
    if (!placesLib || mainLoadedRef.current) return;
    mainLoadedRef.current = true;

    let cancelled = false;
    setLoadingMain(true);
    setMapError(null);

    placesLib.Place.searchByText({
      textQuery: "Oltinko'l tumani, Andijon viloyati, Uzbekistan",
      fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
      maxResultCount: 1,
      language: 'uz',
      region: 'UZ',
    })
      .then((res: PlaceSearchResponse) => {
        if (cancelled) return;
        const first = res.places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          const resolved: ResolvedPlace = {
            id: first.id || 'oltinkol-main',
            name: first.displayName || "Oltinko'l tumani, Andijon viloyati",
            address:
              first.formattedAddress || "Oltinko'l tumani, Andijon viloyati, O'zbekiston",
            lat,
            lng,
            googleMapsURI: first.googleMapsURI,
            isMain: true,
          };
          setMainCenter(resolved);
          setSelectedPlace(resolved);
          if (map) {
            map.panTo({ lat, lng });
            map.setZoom(13);
          }
        } else {
          setMapError("Oltinko'l tumani koordinatalari topilmadi.");
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error('Places searchByText error:', err);
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setMapError("Xarita ma'lumotlarini yuklashda xatolik yuz berdi.");
      })
      .finally(() => {
        if (!cancelled) setLoadingMain(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  // Center map cleanly whenever mainCenter resolves
  useEffect(() => {
    if (map && mainCenter) {
      map.panTo({ lat: mainCenter.lat, lng: mainCenter.lng });
      map.setZoom(13);
    }
  }, [map, mainCenter]);

  const runPlaceSearch = useCallback(
    async (query: string, categoryId: string | null = null) => {
      const clean = query.trim();
      if (!placesLib || !clean) return;
      const reqKey = `${clean.toLowerCase()}::${categoryId || 'custom'}`;
      if (lastSearchKeyRef.current === reqKey && nearbyPlaces.length > 0) return;
      lastSearchKeyRef.current = reqKey;

      setLoadingSearch(true);
      setActiveCategory(categoryId);
      setMapError(null);

      try {
        const res = await placesLib.Place.searchByText({
          textQuery: clean,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'rating', 'googleMapsURI'],
          maxResultCount: 8,
          language: 'uz',
          region: 'UZ',
          ...(mainCenter
            ? {
                locationBias: {
                  center: { lat: mainCenter.lat, lng: mainCenter.lng },
                  radius: 10000,
                },
              }
            : {}),
        });

        const typedRes = res as PlaceSearchResponse;
        const mapped: ResolvedPlace[] = (typedRes.places || [])
          .filter((p: PlaceSearchItem) => Boolean(p.location))
          .map((p: PlaceSearchItem, idx: number) => ({
            id: p.id || `place-${idx}`,
            name: p.displayName || 'Joy',
            address: p.formattedAddress || "Oltinko'l tumani",
            lat: p.location!.lat(),
            lng: p.location!.lng(),
            rating: p.rating,
            googleMapsURI: p.googleMapsURI,
          }));

        setNearbyPlaces(mapped);
        if (mapped.length > 0 && map) {
          const first = mapped[0];
          setSelectedPlace(first);
          map.panTo({ lat: first.lat, lng: first.lng });
          map.setZoom(14);
        } else if (mapped.length === 0) {
          setMapError("Ushbu so'rov bo'yicha Oltinko'l atrofida joy topilmadi.");
        }
      } catch (err) {
        console.error('Nearby search error:', err);
        const msg = String((err as Error)?.message || err);
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setMapError("Qidiruvni bajarib bo'lmadi. Qaytadan urinib ko'ring.");
      } finally {
        setLoadingSearch(false);
      }
    },
    [placesLib, mainCenter, map, nearbyPlaces.length]
  );

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Brauzeringiz joylashuvni aniqlashni qo'llab-quvvatlamaydi.");
      return;
    }
    setGeoStatus('Joylashuv aniqlanmoqda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(coords);
        if (mainCenter) {
          const dist = haversineKm(coords.lat, coords.lng, mainCenter.lat, mainCenter.lng);
          setGeoStatus(`Sizdan Oltinko‘lgacha taxminiy masofa: ${dist.toFixed(1)} km`);
        } else {
          setGeoStatus('Joylashuvingiz aniqlandi.');
        }
        if (map) {
          map.panTo(coords);
          map.setZoom(13);
        }
      },
      () => {
        setGeoStatus("Joylashuvga ruxsat berilmadi.");
      },
      { timeout: 8000 }
    );
  };

  const handleResetCenter = () => {
    if (map && mainCenter) {
      map.panTo({ lat: mainCenter.lat, lng: mainCenter.lng });
      map.setZoom(13);
      setSelectedPlace(mainCenter);
    }
  };

  const mapsFailed =
    loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE;

  const distanceToAcademy =
    userPos && mainCenter
      ? haversineKm(userPos.lat, userPos.lng, mainCenter.lat, mainCenter.lng)
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium mb-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Andijon viloyati · Oltinko‘l tumani · Bo‘ston QFY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Xarita va Joylashuv
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Campus AI Academy manzili va Oltinko‘l tumanidagi muhim joylarni Google Xaritada ko‘ring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMapTypeId((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
            className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>{mapTypeId === 'roadmap' ? 'Sun’iy yo‘ldosh' : 'Oddiy xarita'}</span>
          </button>

          <button
            type="button"
            onClick={handleLocateMe}
            className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mening joylashuvim</span>
          </button>

          <button
            type="button"
            onClick={handleResetCenter}
            disabled={!mainCenter}
            className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Oltinko‘l markazi</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map Column (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 h-[480px] lg:h-[580px] w-full">
            {mapsFailed ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-rose-400" />
                <p className="text-sm font-semibold text-white">
                  Google Xaritani yuklab bo‘lmadi
                </p>
                <p className="text-xs text-slate-400 max-w-sm">
                  Internet aloqangizni tekshiring yoki quyidagi tugma orqali to‘g‘ridan-to‘g‘ri Google Maps da oching.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Oltinko%27l+tumani,+Andijon+viloyati,+Uzbekistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <span>Google Maps da ochish</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : !mainCenter ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                {mapError ? (
                  <>
                    <AlertCircle className="w-8 h-8 text-rose-400" />
                    <p className="text-sm font-semibold text-white">{mapError}</p>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Oltinko%27l+tumani,+Andijon+viloyati,+Uzbekistan"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <span>Google Maps da ochish</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-7 h-7 animate-spin text-cyan-400" />
                    <p className="text-xs text-slate-400">
                      Andijon viloyati, Oltinko‘l tumani xaritadan aniqlanmoqda...
                    </p>
                  </>
                )}
              </div>
            ) : (
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={{ lat: mainCenter.lat, lng: mainCenter.lng }}
                defaultZoom={13}
                mapTypeId={mapTypeId}
                gestureHandling="greedy"
                className="w-full h-full"
              >
                <PlaceMarker
                  place={mainCenter}
                  isSelected={selectedPlace?.id === mainCenter.id}
                  onSelect={(p) => setSelectedPlace(p)}
                  onClose={() => setSelectedPlace(null)}
                />

                {nearbyPlaces.map((place) => (
                  <PlaceMarker
                    key={place.id}
                    place={place}
                    isSelected={selectedPlace?.id === place.id}
                    onSelect={(p) => setSelectedPlace(p)}
                    onClose={() => setSelectedPlace(null)}
                  />
                ))}

                {userPos && (
                  <AdvancedMarker position={userPos} title="Sizning joylashuvingiz">
                    <div className="w-4 h-4 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-md" />
                  </AdvancedMarker>
                )}
              </GoogleMap>
            )}

            {(loadingMain || loadingSearch) && !mapsFailed && (
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-xs text-slate-200 flex items-center gap-2 pointer-events-none">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                <span>{loadingMain ? "Oltinko'l aniqlanmoqda..." : 'Qidirilmoqda...'}</span>
              </div>
            )}
          </div>

          {geoStatus && (
            <p className="text-xs text-emerald-300 font-medium flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>{geoStatus}</span>
            </p>
          )}

          {mapError && (
            <p className="text-xs text-rose-400 flex items-center gap-1.5" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{mapError}</span>
            </p>
          )}
        </div>

        {/* Right Info & Search Column (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Academy Address Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white">Manzil ma’lumotlari</h2>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">CAMPUS AI ACADEMY</div>
                  <div className="text-slate-400 mt-0.5">
                    {mainCenter?.address || "Andijon viloyati, Oltinko'l tumani, O'zbekiston"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Ish vaqti: 08:00 – 20:00 (har kuni)</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="tabular-nums space-y-0.5">
                  <div>
                    <a href="tel:+998930382524" className="hover:text-cyan-300">+998 93 038 25 24</a>
                  </div>
                  <div>
                    <a href="tel:+998932633456" className="hover:text-cyan-300">+998 93 263 34 56</a>
                  </div>
                </div>
              </div>

              {mainCenter && (
                <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 tabular-nums">
                  {mainCenter.lat.toFixed(5)}, {mainCenter.lng.toFixed(5)}
                </div>
              )}

              {distanceToAcademy !== null && (
                <div className="text-xs font-semibold text-emerald-300 tabular-nums">
                  Masofa: {distanceToAcademy.toFixed(1)} km
                </div>
              )}
            </div>

            <a
              href={
                mainCenter
                  ? `https://www.google.com/maps/dir/?api=1&destination=${mainCenter.lat},${mainCenter.lng}`
                  : "https://www.google.com/maps/search/?api=1&query=Oltinko%27l+tumani,+Andijon+viloyati,+Uzbekistan"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Yo‘nalish olish</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Search Nearby Places */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white">Oltinko‘l atrofidan qidirish</h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  runPlaceSearch(`${searchQuery.trim()} Oltinko'l Andijon`, null);
                }
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Joy nomi..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                disabled={loadingSearch || !placesLib}
                className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Qidirish
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_FILTERS.map((cat) => {
                const Icon = cat.icon;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => runPlaceSearch(cat.query, cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-indigo-600 border-indigo-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {nearbyPlaces.length > 0 && (
              <div className="pt-2 border-t border-slate-800 max-h-56 overflow-y-auto space-y-1.5">
                {nearbyPlaces.map((place) => {
                  const selected = selectedPlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => {
                        setSelectedPlace(place);
                        if (map) {
                          map.panTo({ lat: place.lat, lng: place.lng });
                          map.setZoom(15);
                        }
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-slate-800 border-amber-400/60'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white truncate">
                        {place.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {place.address}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const LocationMapView: React.FC = () => {
  if (!MAPS_API_KEY) {
    return (
      <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
        <MapPin className="w-8 h-8 text-cyan-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Xarita — Andijon viloyati, Oltinko‘l tumani</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Interaktiv xaritani ishga tushirish uchun <code className="text-cyan-300">VITE_GOOGLE_MAPS_API_KEY</code> sozlangan bo‘lishi kerak. Hozircha quyidagi tugma orqali to‘g‘ridan-to‘g‘ri Google Maps da ochishingiz mumkin.
        </p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Oltinko%27l+tumani,+Andijon+viloyati,+Uzbekistan"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
        >
          <span>Google Maps da ochish</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker', 'places']}
      language="uz"
      region="UZ"
    >
      <OltinkolMapInner />
    </APIProvider>
  );
};

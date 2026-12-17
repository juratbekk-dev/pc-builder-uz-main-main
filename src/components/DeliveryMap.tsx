import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  PickupPoint,
  UZBEKISTAN_BOUNDS,
  UZBEKISTAN_MAP_CENTER,
  getLocalizedPickupPoint
} from "@/data/deliveryData";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Locate, Navigation, Plus, Minus } from "lucide-react";

interface DeliveryMapProps {
  pickupPoints: PickupPoint[];
  selectedPoint: PickupPoint | null;
  onSelectPoint: (point: PickupPoint) => void;
  homeDeliveryCoords?: { lat: number; lng: number } | null;
  onPinHomeLocation?: (lat: number, lng: number) => void;
  trackedOrderCoords?: { lat: number; lng: number; label?: string } | null;
  mode?: "pickup" | "home" | "tracking";
}

export default function DeliveryMap({
  pickupPoints,
  selectedPoint,
  onSelectPoint,
  homeDeliveryCoords,
  onPinHomeLocation,
  trackedOrderCoords,
  mode = "pickup"
}: DeliveryMapProps) {
  const { language, t } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const userPinMarkerRef = useRef<L.Marker | null>(null);
  const trackingMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const bounds = L.latLngBounds(
      UZBEKISTAN_BOUNDS[0],
      UZBEKISTAN_BOUNDS[1]
    );

    const map = L.map(mapContainerRef.current, {
      center: [UZBEKISTAN_MAP_CENTER.lat, UZBEKISTAN_MAP_CENTER.lng],
      zoom: UZBEKISTAN_MAP_CENTER.zoom,
      minZoom: 5.5,
      maxZoom: 18,
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd",
      maxZoom: 19,
      bounds: bounds
    }).addTo(map);

    markersGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Map Click Listener for Home Delivery Pin
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (mode === "home" && onPinHomeLocation) {
        const { lat, lng } = e.latlng;
        if (
          lat >= UZBEKISTAN_BOUNDS[0][0] &&
          lat <= UZBEKISTAN_BOUNDS[1][0] &&
          lng >= UZBEKISTAN_BOUNDS[0][1] &&
          lng <= UZBEKISTAN_BOUNDS[1][1]
        ) {
          onPinHomeLocation(lat, lng);
        }
      }
    };

    map.on("click", handleMapClick);
    return () => {
      map.off("click", handleMapClick);
    };
  }, [mode, onPinHomeLocation]);

  // Update Pickup Point Markers with Localization
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    pickupPoints.forEach((rawPt) => {
      const pt = getLocalizedPickupPoint(rawPt, language);
      const isSelected = selectedPoint?.id === pt.id;

      const markerHtml = `
        <div class="relative group cursor-pointer">
          <div class="w-8 h-8 rounded-full ${
            isSelected
              ? "bg-cyan-500 ring-4 ring-cyan-500/40 animate-pulse scale-125"
              : "bg-cyan-950 border-2 border-cyan-400 hover:border-cyan-300 hover:scale-110"
          } transition-all duration-300 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <svg class="w-4 h-4 ${isSelected ? "text-black" : "text-cyan-400"}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          ${
            pt.is247
              ? `<span class="absolute -top-1 -right-1 flex h-3 w-3">
                   <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                   <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                 </span>`
              : ""
          }
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: "custom-leaflet-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      const popupContent = `
        <div class="p-3 max-w-xs text-slate-100 font-sans">
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <h4 class="font-bold text-sm text-cyan-300 leading-tight">${pt.name}</h4>
            <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              ★ ${pt.rating}
            </span>
          </div>
          
          <div class="text-xs text-slate-300 mb-2 space-y-1">
            <p class="flex items-center gap-1">
              <span class="text-slate-400">📍</span> ${pt.address}
            </p>
            <p class="flex items-center gap-1 text-slate-300">
              <span class="text-slate-400">⏰</span> ${pt.workingHours}
            </p>
            <p class="flex items-center gap-1 text-cyan-400 font-medium">
              <span class="text-slate-400">📞</span> ${pt.phone}
            </p>
          </div>

          <div class="mb-3">
            <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">${t("delivery_map.services")}</p>
            <div class="flex flex-wrap gap-1">
              ${pt.services
                .map(
                  (s) =>
                    `<span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-cyan-300 border border-slate-700">${s}</span>`
                )
                .join("")}
            </div>
          </div>

          <button id="btn-select-pt-${pt.id}" class="w-full py-1.5 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs rounded shadow-md transition-all">
            ${t("delivery_map.btn_select_pickup")}
          </button>
        </div>
      `;

      const marker = L.marker([pt.lat, pt.lng], { icon: customIcon }).addTo(layerGroup);
      marker.bindPopup(popupContent, {
        className: "custom-leaflet-popup",
        maxWidth: 280
      });

      marker.on("popupopen", () => {
        const btn = document.getElementById(`btn-select-pt-${pt.id}`);
        if (btn) {
          btn.addEventListener("click", () => {
            onSelectPoint(pt);
            marker.closePopup();
          });
        }
      });

      if (isSelected) {
        map.flyTo([pt.lat, pt.lng], 13, { duration: 1.2 });
      }
    });
  }, [pickupPoints, selectedPoint, onSelectPoint, language, t]);

  // Handle Home Delivery Pin Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (homeDeliveryCoords && mode === "home") {
      if (userPinMarkerRef.current) {
        userPinMarkerRef.current.setLatLng([homeDeliveryCoords.lat, homeDeliveryCoords.lng]);
      } else {
        const userIcon = L.divIcon({
          html: `
            <div class="relative cursor-pointer">
              <div class="w-9 h-9 rounded-full bg-emerald-500 ring-4 ring-emerald-500/40 animate-bounce flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <svg class="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
              </div>
            </div>
          `,
          className: "user-home-pin",
          iconSize: [36, 36],
          iconAnchor: [18, 36]
        });

        userPinMarkerRef.current = L.marker([homeDeliveryCoords.lat, homeDeliveryCoords.lng], {
          icon: userIcon
        }).addTo(map);
      }

      map.flyTo([homeDeliveryCoords.lat, homeDeliveryCoords.lng], 14, { duration: 1.2 });
    } else if (userPinMarkerRef.current) {
      userPinMarkerRef.current.remove();
      userPinMarkerRef.current = null;
    }
  }, [homeDeliveryCoords, mode]);

  // Handle Tracked Order Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (trackedOrderCoords && mode === "tracking") {
      if (trackingMarkerRef.current) {
        trackingMarkerRef.current.setLatLng([trackedOrderCoords.lat, trackedOrderCoords.lng]);
      } else {
        const trackingIcon = L.divIcon({
          html: `
            <div class="relative cursor-pointer">
              <div class="w-10 h-10 rounded-full bg-amber-500 ring-4 ring-amber-500/40 animate-pulse flex items-center justify-center shadow-lg shadow-amber-500/30">
                <svg class="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-amber-400 text-[11px] font-bold px-2 py-0.5 rounded border border-amber-500/40 shadow-md">
                ${trackedOrderCoords.label || t("delivery_map.step_3_title")}
              </div>
            </div>
          `,
          className: "tracking-order-pin",
          iconSize: [40, 40],
          iconAnchor: [20, 40]
        });

        trackingMarkerRef.current = L.marker([trackedOrderCoords.lat, trackedOrderCoords.lng], {
          icon: trackingIcon
        }).addTo(map);
      }

      map.flyTo([trackedOrderCoords.lat, trackedOrderCoords.lng], 13, { duration: 1.2 });
    } else if (trackingMarkerRef.current) {
      trackingMarkerRef.current.remove();
      trackingMarkerRef.current = null;
    }
  }, [trackedOrderCoords, mode, t]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetCenter = () => {
    mapInstanceRef.current?.flyTo(
      [UZBEKISTAN_MAP_CENTER.lat, UZBEKISTAN_MAP_CENTER.lng],
      UZBEKISTAN_MAP_CENTER.zoom,
      { duration: 1.2 }
    );
  };

  return (
    <div class="relative w-full h-full min-h-[450px] lg:min-h-[620px] rounded-2xl overflow-hidden border border-cyan-500/20 shadow-2xl bg-slate-950">
      <div ref={mapContainerRef} class="w-full h-full z-0" />

      {/* Watermark / Uzbekistan Restriction Badge */}
      <div class="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-cyan-500/30 flex items-center gap-2 shadow-lg">
        <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
        <span class="text-xs font-semibold text-cyan-300">{t("delivery_map.map_watermark")}</span>
      </div>

      {/* Custom Map Control Buttons */}
      <div class="absolute bottom-6 right-4 z-10 flex flex-col gap-2">
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomIn}
          class="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-cyan-950 hover:border-cyan-500 text-slate-200 hover:text-cyan-300 transition-all shadow-lg"
          title={t("delivery_map.map_zoom_in")}
        >
          <Plus class="w-5 h-5" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomOut}
          class="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-cyan-950 hover:border-cyan-500 text-slate-200 hover:text-cyan-300 transition-all shadow-lg"
          title={t("delivery_map.map_zoom_out")}
        >
          <Minus class="w-5 h-5" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleResetCenter}
          class="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-cyan-950 hover:border-cyan-500 text-slate-200 hover:text-cyan-300 transition-all shadow-lg"
          title={t("delivery_map.map_recenter")}
        >
          <Locate class="w-5 h-5" />
        </Button>
      </div>

      {/* Mode Specific Info Banner */}
      {mode === "home" && (
        <div class="absolute bottom-6 left-4 right-16 lg:right-auto z-10 bg-slate-900/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2 shadow-xl animate-fade-in">
          <Navigation class="w-4 h-4 text-emerald-400 shrink-0 animate-bounce" />
          <span>{t("delivery_map.map_home_banner")}</span>
        </div>
      )}

      {/* Embedded Leaflet Custom Styles */}
      <style>{`
        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          background: rgba(15, 23, 42, 0.95) !important;
          backdrop-filter: blur(12px);
          border: 1px solid rgba(6, 182, 212, 0.3) !important;
          border-radius: 14px !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(6, 182, 212, 0.2) !important;
        }
        .custom-leaflet-popup .leaflet-popup-tip {
          background: rgba(15, 23, 42, 0.95) !important;
          border: 1px solid rgba(6, 182, 212, 0.3) !important;
        }
        .leaflet-container {
          background: #020617 !important;
          font-family: inherit !important;
        }
      `}</style>
    </div>
  );
}

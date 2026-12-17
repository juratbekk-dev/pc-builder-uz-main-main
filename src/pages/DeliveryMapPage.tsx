import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  MapPin, Truck, Search, Clock, Phone, Navigation,
  CheckCircle2, Package, Sparkles, Store, Globe, ChevronDown
} from "lucide-react";
import {
  pickupPoints,
  sampleTrackedOrders,
  findNearestPickupPoint,
  calculateDeliveryCostAndDays,
  getLocalizedRegionName,
  getLocalizedPickupPoint,
  PickupPoint,
  TrackedOrder
} from "@/data/deliveryData";
import { uzbekistanRegions } from "@/data/locations";
import { useLocationContext } from "@/contexts/LocationContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { languageDetails, Language } from "@/lib/translations";
import DeliveryMap from "@/components/DeliveryMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function DeliveryMapPage() {
  const { language, setLanguage, t } = useLanguage();
  const { selectedRegion, setLocation } = useLocationContext();

  const [activeTab, setActiveTab] = useState<"pickup" | "home" | "tracking" | "seller">("pickup");
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPickupPoint, setSelectedPickupPoint] = useState<PickupPoint | null>(pickupPoints[0]);

  // Home Delivery State
  const [homeRegion, setHomeRegion] = useState<string>(selectedRegion || "Toshkent shahri");
  const [homeDistrict, setHomeDistrict] = useState<string>("Yunusobod tumani");
  const [homeStreetAddress, setHomeStreetAddress] = useState<string>("");
  const [homePinnedCoords, setHomePinnedCoords] = useState<{ lat: number; lng: number } | null>({
    lat: 41.311081,
    lng: 69.240562
  });

  // Tracking State
  const [trackingCodeInput, setTrackingCodeInput] = useState<string>("UZ-89324-PC");
  const [activeTrackedOrder, setActiveTrackedOrder] = useState<TrackedOrder | null>(sampleTrackedOrders[0]);

  // Seller State
  const [sellerFulfillmentOption, setSellerFulfillmentOption] = useState<"pickup" | "home" | "both">("both");
  const [sellerHubId, setSellerHubId] = useState<string>(pickupPoints[0].id);

  // Region district options for Home Delivery tab
  const currentRegionObject = useMemo(() => {
    return uzbekistanRegions.find((r) => r.name === homeRegion) || uzbekistanRegions[0];
  }, [homeRegion]);

  // Filtered Pickup Points with Localization
  const filteredPickupPoints = useMemo(() => {
    return pickupPoints
      .map((pt) => getLocalizedPickupPoint(pt, language))
      .filter((pt) => {
        const matchesRegion =
          selectedRegionFilter === "all" ||
          pt.regionName.toLowerCase() === selectedRegionFilter.toLowerCase();
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !q ||
          pt.name.toLowerCase().includes(q) ||
          pt.address.toLowerCase().includes(q) ||
          pt.district.toLowerCase().includes(q) ||
          pt.regionName.toLowerCase().includes(q);
        return matchesRegion && matchesQuery;
      });
  }, [selectedRegionFilter, searchQuery, language]);

  // Localized Selected Pickup Point
  const localizedSelectedPoint = useMemo(() => {
    if (!selectedPickupPoint) return null;
    return getLocalizedPickupPoint(selectedPickupPoint, language);
  }, [selectedPickupPoint, language]);

  // Handle Find Nearest Pickup Point
  const handleFindNearest = () => {
    if (navigator.geolocation) {
      toast.info(t("delivery_map.toast_loc_detecting"));
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const nearest = findNearestPickupPoint(latitude, longitude, pickupPoints);
          setSelectedPickupPoint(nearest.point);
          const locPt = getLocalizedPickupPoint(nearest.point, language);
          toast.success(t("delivery_map.toast_nearest_found", { name: locPt.name, dist: nearest.distanceKm }));
        },
        () => {
          const defaultPt = pickupPoints[0];
          setSelectedPickupPoint(defaultPt);
          const locPt = getLocalizedPickupPoint(defaultPt, language);
          toast.success(t("delivery_map.toast_default_hub", { name: locPt.name }));
        }
      );
    } else {
      const defaultPt = pickupPoints[0];
      setSelectedPickupPoint(defaultPt);
      const locPt = getLocalizedPickupPoint(defaultPt, language);
      toast.success(t("delivery_map.toast_default_hub", { name: locPt.name }));
    }
  };

  // Handle Select Pickup Point
  const handleSelectPickupPoint = (point: PickupPoint) => {
    setSelectedPickupPoint(point);
    const locPt = getLocalizedPickupPoint(point, language);
    setLocation(point.regionName, point.district);
    toast.success(t("delivery_map.toast_point_selected", { name: locPt.name }));
  };

  // Handle Map Click for Home Delivery Pin
  const handlePinHomeLocation = (lat: number, lng: number) => {
    setHomePinnedCoords({ lat, lng });
    toast.success(t("delivery_map.toast_pinned", { lat: lat.toFixed(4), lng: lng.toFixed(4) }));
  };

  // Home Delivery Calculations
  const homeDeliveryCalc = useMemo(() => {
    return calculateDeliveryCostAndDays(currentRegionObject.id, true, language);
  }, [currentRegionObject, language]);

  // Order Tracking Search
  const handleSearchTrackingOrder = () => {
    const code = trackingCodeInput.trim().toUpperCase();
    const found = sampleTrackedOrders.find(
      (o) => o.trackingNumber.toUpperCase() === code || o.orderId.toUpperCase() === code
    );
    if (found) {
      setActiveTrackedOrder(found);
      toast.success(t("delivery_map.toast_order_found", { code: found.trackingNumber }));
    } else {
      toast.error(t("delivery_map.toast_order_not_found"));
    }
  };

  // Save Seller Settings
  const handleSaveSellerSettings = () => {
    toast.success(t("delivery_map.toast_seller_saved"));
  };

  const currentLangDetails = languageDetails[language];

  return (
    <div class="min-h-screen bg-slate-950 text-slate-100 pt-6 pb-20 px-4 sm:px-6 lg:px-8 font-sans">
      <div class="max-w-7xl mx-auto space-y-8">
        
        {/* HERO HEADER SECTION */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          class="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-slate-900 via-cyan-950/60 to-slate-900 border border-cyan-500/30 overflow-hidden shadow-2xl"
        >
          <div class="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div class="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* TOP RIGHT LANGUAGE SELECTOR */}
          <div class="absolute top-6 right-6 z-20">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  id="delivery-page-lang-btn"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/30 text-white text-xs font-bold transition-all shadow-xl backdrop-blur-md"
                >
                  <img
                    src={currentLangDetails.flag}
                    alt={currentLangDetails.name}
                    class="w-4 h-3 object-cover rounded-sm"
                  />
                  <span>{currentLangDetails.name}</span>
                  <ChevronDown class="w-3.5 h-3.5 text-cyan-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="bg-slate-900/95 border-slate-800 rounded-2xl p-1 text-slate-100 z-50">
                {(Object.keys(languageDetails) as Language[]).map((langKey) => (
                  <DropdownMenuItem
                    key={langKey}
                    onClick={() => {
                      setLanguage(langKey);
                      toast.success(
                        langKey === "uz"
                          ? "Til o'zgartirildi: O'zbekcha"
                          : langKey === "en"
                          ? "Language changed: English"
                          : "Язык изменен: Русский"
                      );
                    }}
                    class={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      language === langKey ? "bg-cyan-500/20 text-cyan-300 font-bold" : "hover:bg-slate-800"
                    }`}
                  >
                    <img
                      src={languageDetails[langKey].flag}
                      alt={languageDetails[langKey].name}
                      class="w-4 h-3 object-cover rounded-sm"
                    />
                    <span>{languageDetails[langKey].name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div class="relative z-10 space-y-4 max-w-3xl pr-28 sm:pr-0">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wide">
              <Truck class="w-4 h-4 animate-bounce" />
              <span>{t("delivery_map.badge")}</span>
            </div>

            <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t("delivery_map.hero_title")}{" "}
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400">
                {t("delivery_map.hero_title_highlight")}
              </span>
            </h1>

            <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t("delivery_map.hero_subtitle")}
            </p>
          </div>

          {/* QUICK STATS CARDS */}
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-slate-800/80">
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 backdrop-blur-md">
              <p class="text-xs text-slate-400 font-medium">{t("delivery_map.stat_pickup_title")}</p>
              <p class="text-xl sm:text-2xl font-bold text-cyan-400 mt-1">{t("delivery_map.stat_pickup_val")}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">{t("delivery_map.stat_pickup_desc")}</p>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 backdrop-blur-md">
              <p class="text-xs text-slate-400 font-medium">{t("delivery_map.stat_free_title")}</p>
              <p class="text-xl sm:text-2xl font-bold text-emerald-400 mt-1">{t("delivery_map.stat_free_val")}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">{t("delivery_map.stat_free_desc")}</p>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 backdrop-blur-md">
              <p class="text-xs text-slate-400 font-medium">{t("delivery_map.stat_speed_title")}</p>
              <p class="text-xl sm:text-2xl font-bold text-purple-400 mt-1">{t("delivery_map.stat_speed_val")}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">{t("delivery_map.stat_speed_desc")}</p>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 backdrop-blur-md">
              <p class="text-xs text-slate-400 font-medium">{t("delivery_map.stat_guarantee_title")}</p>
              <p class="text-xl sm:text-2xl font-bold text-amber-400 mt-1">{t("delivery_map.stat_guarantee_val")}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">{t("delivery_map.stat_guarantee_desc")}</p>
            </div>
          </div>
        </motion.div>

        {/* NAVIGATION TABS */}
        <div class="flex flex-wrap items-center justify-between gap-3 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 backdrop-blur-md">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab("pickup")}
              class={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                activeTab === "pickup"
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/25"
                  : "text-slate-300 hover:text-cyan-400 hover:bg-slate-800/60"
              }`}
            >
              <MapPin class="w-4 h-4" />
              <span>{t("delivery_map.tab_pickup")}</span>
            </button>

            <button
              onClick={() => setActiveTab("home")}
              class={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                activeTab === "home"
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/25"
                  : "text-slate-300 hover:text-emerald-400 hover:bg-slate-800/60"
              }`}
            >
              <Truck class="w-4 h-4" />
              <span>{t("delivery_map.tab_home")}</span>
            </button>

            <button
              onClick={() => setActiveTab("tracking")}
              class={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                activeTab === "tracking"
                  ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
                  : "text-slate-300 hover:text-purple-400 hover:bg-slate-800/60"
              }`}
            >
              <Package class="w-4 h-4" />
              <span>{t("delivery_map.tab_tracking")}</span>
            </button>

            <button
              onClick={() => setActiveTab("seller")}
              class={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                activeTab === "seller"
                  ? "bg-amber-500 text-black shadow-lg shadow-amber-500/25"
                  : "text-slate-300 hover:text-amber-400 hover:bg-slate-800/60"
              }`}
            >
              <Store class="w-4 h-4" />
              <span>{t("delivery_map.tab_seller")}</span>
            </button>
          </div>

          {activeTab === "pickup" && (
            <Button
              onClick={handleFindNearest}
              class="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-md py-2.5 px-4 flex items-center justify-center gap-2 border border-cyan-400/30"
            >
              <Navigation class="w-4 h-4 animate-spin-slow" />
              <span>{t("delivery_map.btn_find_nearest")}</span>
            </Button>
          )}
        </div>

        {/* TAB 1: PICKUP POINTS VIEW */}
        {activeTab === "pickup" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            class="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* LEFT: MAP COMPONENT */}
            <div class="lg:col-span-7 xl:col-span-8 h-[480px] lg:h-[680px]">
              <DeliveryMap
                pickupPoints={pickupPoints}
                selectedPoint={localizedSelectedPoint}
                onSelectPoint={handleSelectPickupPoint}
                mode="pickup"
              />
            </div>

            {/* RIGHT: SEARCH & PICKUP LIST SIDEBAR */}
            <div class="lg:col-span-5 xl:col-span-4 space-y-4 flex flex-col h-[680px]">
              {/* Filter Controls */}
              <div class="p-4 rounded-2xl bg-slate-900 border border-cyan-500/20 space-y-3 shrink-0">
                <div class="relative">
                  <Search class="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("delivery_map.search_placeholder")}
                    class="pl-10 bg-slate-950 border-slate-800 focus:border-cyan-500 text-xs text-white rounded-xl placeholder:text-slate-500"
                  />
                </div>

                <div class="flex items-center gap-2">
                  <select
                    value={selectedRegionFilter}
                    onChange={(e) => setSelectedRegionFilter(e.target.value)}
                    class="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-cyan-300 font-semibold focus:outline-none focus:border-cyan-500"
                  >
                    <option value="all">{t("delivery_map.all_regions")}</option>
                    {uzbekistanRegions.map((reg) => (
                      <option key={reg.id} value={reg.name}>
                        {getLocalizedRegionName(reg.name, language)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pickup Points List */}
              <div class="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                {filteredPickupPoints.length === 0 ? (
                  <div class="p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800 text-slate-400 text-xs">
                    {t("delivery_map.no_results")}
                  </div>
                ) : (
                  filteredPickupPoints.map((pt) => {
                    const isSelected = selectedPickupPoint?.id === pt.id;
                    return (
                      <div
                        key={pt.id}
                        onClick={() => setSelectedPickupPoint(pt)}
                        class={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 border-cyan-500 ring-2 ring-cyan-500/20 shadow-lg shadow-cyan-500/10"
                            : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                        }`}
                      >
                        <div class="flex items-start justify-between gap-2 mb-1.5">
                          <h3 class="font-bold text-sm text-white hover:text-cyan-300 transition-colors">
                            {pt.name}
                          </h3>
                          <span class="px-2 py-0.5 rounded text-[11px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800/60 shrink-0">
                            ★ {pt.rating}
                          </span>
                        </div>

                        <p class="text-xs text-slate-300 mb-2 flex items-start gap-1.5">
                          <MapPin class="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{pt.address}</span>
                        </p>

                        <div class="text-[11px] text-slate-400 space-y-1 mb-3">
                          <p class="flex items-center gap-1.5">
                            <Clock class="w-3.5 h-3.5 text-slate-400" />
                            <span>{pt.workingHours}</span>
                          </p>
                          <p class="flex items-center gap-1.5 text-cyan-400 font-medium">
                            <Phone class="w-3.5 h-3.5" />
                            <span>{pt.phone}</span>
                          </p>
                        </div>

                        <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                          <div class="flex flex-wrap gap-1">
                            {pt.services.slice(0, 2).map((srv) => (
                              <span key={srv} class="px-1.5 py-0.5 rounded bg-slate-950 text-[10px] text-slate-400 border border-slate-800">
                                {srv}
                              </span>
                            ))}
                            {pt.services.length > 2 && (
                              <span class="px-1.5 py-0.5 rounded bg-slate-950 text-[10px] text-cyan-400 border border-slate-800">
                                +{pt.services.length - 2}
                              </span>
                            )}
                          </div>

                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectPickupPoint(pt);
                            }}
                            class={`text-xs font-bold rounded-xl py-1 px-3 ${
                              isSelected
                                ? "bg-cyan-500 text-black hover:bg-cyan-400"
                                : "bg-slate-800 text-cyan-300 hover:bg-slate-700"
                            }`}
                          >
                            {isSelected ? t("delivery_map.selected") : t("delivery_map.btn_select")}
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: HOME DELIVERY VIEW */}
        {activeTab === "home" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            class="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* LEFT: MAP FOR PINNING LOCATION */}
            <div class="lg:col-span-7 xl:col-span-8 h-[480px] lg:h-[620px]">
              <DeliveryMap
                pickupPoints={pickupPoints}
                selectedPoint={null}
                onSelectPoint={() => {}}
                homeDeliveryCoords={homePinnedCoords}
                onPinHomeLocation={handlePinHomeLocation}
                mode="home"
              />
            </div>

            {/* RIGHT: ADDRESS FORM & COST CALCULATION */}
            <div class="lg:col-span-5 xl:col-span-4 space-y-4">
              <div class="p-6 rounded-3xl bg-slate-900 border border-emerald-500/30 space-y-5 shadow-xl">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Truck class="w-5 h-5" />
                  </div>
                  <div>
                    <h3 class="font-bold text-base text-white">{t("delivery_map.home_title")}</h3>
                    <p class="text-xs text-slate-400">{t("delivery_map.home_subtitle")}</p>
                  </div>
                </div>

                <div class="space-y-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">{t("delivery_map.select_region")}</label>
                    <select
                      value={homeRegion}
                      onChange={(e) => {
                        setHomeRegion(e.target.value);
                        const reg = uzbekistanRegions.find((r) => r.name === e.target.value);
                        if (reg && reg.districts.length > 0) {
                          setHomeDistrict(reg.districts[0]);
                        }
                      }}
                      class="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-medium focus:outline-none focus:border-emerald-500"
                    >
                      {uzbekistanRegions.map((reg) => (
                        <option key={reg.id} value={reg.name}>
                          {getLocalizedRegionName(reg.name, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">{t("delivery_map.select_district")}</label>
                    <select
                      value={homeDistrict}
                      onChange={(e) => setHomeDistrict(e.target.value)}
                      class="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-medium focus:outline-none focus:border-emerald-500"
                    >
                      {currentRegionObject.districts.map((dst) => (
                        <option key={dst} value={dst}>
                          {dst}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">{t("delivery_map.street_label")}</label>
                    <Input
                      type="text"
                      value={homeStreetAddress}
                      onChange={(e) => setHomeStreetAddress(e.target.value)}
                      placeholder={t("delivery_map.street_placeholder")}
                      class="bg-slate-950 border-slate-800 focus:border-emerald-500 text-xs text-white rounded-xl placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* COST & TIME SUMMARY BOX */}
                <div class="p-4 rounded-2xl bg-slate-950 border border-emerald-500/20 space-y-3">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-slate-400">{t("delivery_map.est_time_label")}</span>
                    <span class="font-bold text-emerald-400">{homeDeliveryCalc.estimatedDays}</span>
                  </div>
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-slate-400">{t("delivery_map.est_cost_label")}</span>
                    <span class="font-extrabold text-base text-white">
                      {homeDeliveryCalc.costUZS === 0
                        ? t("delivery_map.free_cost")
                        : `${homeDeliveryCalc.costUZS.toLocaleString()} UZS`}
                    </span>
                  </div>
                  {homePinnedCoords && (
                    <div class="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                      <MapPin class="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {t("delivery_map.map_pinned")} {homePinnedCoords.lat.toFixed(4)}, {homePinnedCoords.lng.toFixed(4)}
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  onClick={() => {
                    const locRegion = getLocalizedRegionName(homeRegion, language);
                    setLocation(homeRegion, homeDistrict);
                    toast.success(t("delivery_map.toast_address_saved", { region: locRegion, district: homeDistrict }));
                  }}
                  class="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20"
                >
                  {t("delivery_map.btn_save_address")}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: ORDER TRACKING VIEW */}
        {activeTab === "tracking" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            class="space-y-6"
          >
            {/* SEARCH ORDER TRACKING BAR */}
            <div class="p-6 rounded-3xl bg-slate-900 border border-purple-500/30 shadow-xl space-y-4">
              <div class="flex flex-col sm:flex-row items-center gap-3">
                <div class="relative w-full">
                  <Search class="absolute left-3.5 top-3.5 w-4 h-4 text-purple-400" />
                  <Input
                    type="text"
                    value={trackingCodeInput}
                    onChange={(e) => setTrackingCodeInput(e.target.value)}
                    placeholder={t("delivery_map.tracking_placeholder")}
                    class="pl-10 bg-slate-950 border-slate-800 focus:border-purple-500 text-xs text-white rounded-xl py-3 placeholder:text-slate-500 font-mono"
                  />
                </div>
                <Button
                  onClick={handleSearchTrackingOrder}
                  class="w-full sm:w-auto bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-lg shadow-purple-500/20 shrink-0"
                >
                  {t("delivery_map.btn_track")}
                </Button>
              </div>

              {/* Sample Quick Select Codes */}
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="text-slate-400">{t("delivery_map.sample_orders")}</span>
                {sampleTrackedOrders.map((ord) => (
                  <button
                    key={ord.orderId}
                    onClick={() => {
                      setTrackingCodeInput(ord.trackingNumber);
                      setActiveTrackedOrder(ord);
                    }}
                    class={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all ${
                      activeTrackedOrder?.trackingNumber === ord.trackingNumber
                        ? "bg-purple-500 text-white font-bold"
                        : "bg-slate-950 text-purple-300 border border-purple-900/60 hover:bg-slate-800"
                    }`}
                  >
                    {ord.trackingNumber} ({ord.status === "delivered" ? "Delivered" : "In Route"})
                  </button>
                ))}
              </div>
            </div>

            {/* TRACKED ORDER DETAILS & STATUS STEPPER */}
            {activeTrackedOrder && (
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* MAP WITH TRACKED ORDER LOCATION */}
                <div class="lg:col-span-7 xl:col-span-8 h-[450px] lg:h-[580px]">
                  <DeliveryMap
                    pickupPoints={pickupPoints}
                    selectedPoint={null}
                    onSelectPoint={() => {}}
                    trackedOrderCoords={{
                      lat: activeTrackedOrder.currentLat,
                      lng: activeTrackedOrder.currentLng,
                      label: `${activeTrackedOrder.trackingNumber} - ${activeTrackedOrder.customerName}`
                    }}
                    mode="tracking"
                  />
                </div>

                {/* PROGRESS STATUS CARD */}
                <div class="lg:col-span-5 xl:col-span-4 space-y-4">
                  <div class="p-6 rounded-3xl bg-slate-900 border border-purple-500/30 space-y-6 shadow-xl">
                    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div>
                        <span class="text-[11px] font-mono text-purple-400 font-bold uppercase tracking-wider">
                          {t("delivery_map.tracking_num")} {activeTrackedOrder.trackingNumber}
                        </span>
                        <h3 class="font-bold text-lg text-white mt-0.5">{activeTrackedOrder.orderId}</h3>
                      </div>
                      <span class="px-3 py-1 rounded-full text-xs font-bold bg-purple-950 text-purple-300 border border-purple-700/60">
                        {activeTrackedOrder.status === "preparing" && t("delivery_map.step_1_title")}
                        {activeTrackedOrder.status === "shipped" && t("delivery_map.step_2_title")}
                        {activeTrackedOrder.status === "out_for_delivery" && t("delivery_map.step_3_title")}
                        {activeTrackedOrder.status === "delivered" && t("delivery_map.step_4_title")}
                      </span>
                    </div>

                    {/* 4-STEP VISUAL PROGRESS TRACKER */}
                    <div class="space-y-4">
                      <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t("delivery_map.status_steps_title")}</p>

                      <div class="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2.5 before:bottom-2.5 before:w-0.5 before:bg-slate-800">
                        {/* Step 1: Preparing */}
                        <div class="relative flex items-start gap-3">
                          <div
                            class={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              activeTrackedOrder.statusStep >= 0
                                ? "bg-purple-500 text-white ring-4 ring-purple-500/20"
                                : "bg-slate-800 text-slate-500"
                            }`}
                          >
                            ✓
                          </div>
                          <div>
                            <h4 class="text-xs font-bold text-white">{t("delivery_map.step_1_title")}</h4>
                            <p class="text-[11px] text-slate-400">{t("delivery_map.step_1_desc")}</p>
                          </div>
                        </div>

                        {/* Step 2: Shipped */}
                        <div class="relative flex items-start gap-3">
                          <div
                            class={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              activeTrackedOrder.statusStep >= 1
                                ? "bg-purple-500 text-white ring-4 ring-purple-500/20"
                                : "bg-slate-800 text-slate-500"
                            }`}
                          >
                            ✓
                          </div>
                          <div>
                            <h4 class="text-xs font-bold text-white">{t("delivery_map.step_2_title")}</h4>
                            <p class="text-[11px] text-slate-400">
                              {getLocalizedRegionName(activeTrackedOrder.originCity, language)} → {getLocalizedRegionName(activeTrackedOrder.destinationCity, language)}
                            </p>
                          </div>
                        </div>

                        {/* Step 3: Out for delivery */}
                        <div class="relative flex items-start gap-3">
                          <div
                            class={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              activeTrackedOrder.statusStep >= 2
                                ? "bg-purple-500 text-white ring-4 ring-purple-500/20 animate-pulse"
                                : "bg-slate-800 text-slate-500"
                            }`}
                          >
                            ✓
                          </div>
                          <div>
                            <h4 class="text-xs font-bold text-white">{t("delivery_map.step_3_title")}</h4>
                            <p class="text-[11px] text-slate-400">
                              {activeTrackedOrder.courierName} ({activeTrackedOrder.courierPhone})
                            </p>
                          </div>
                        </div>

                        {/* Step 4: Delivered */}
                        <div class="relative flex items-start gap-3">
                          <div
                            class={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              activeTrackedOrder.statusStep >= 3
                                ? "bg-emerald-500 text-black ring-4 ring-emerald-500/20"
                                : "bg-slate-800 text-slate-500"
                            }`}
                          >
                            ✓
                          </div>
                          <div>
                            <h4 class="text-xs font-bold text-white">{t("delivery_map.step_4_title")}</h4>
                            <p class="text-[11px] text-slate-400">Delivered</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ITEM DETAILS */}
                    <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                      <div class="flex justify-between text-slate-400">
                        <span>{t("delivery_map.recipient")}</span>
                        <span class="text-white font-semibold">{activeTrackedOrder.customerName}</span>
                      </div>
                      <div class="flex justify-between text-slate-400">
                        <span>{t("delivery_map.destination_addr")}</span>
                        <span class="text-white font-semibold">{activeTrackedOrder.destinationAddress}</span>
                      </div>
                      <div class="flex justify-between text-slate-400">
                        <span>{t("delivery_map.est_delivery_time")}</span>
                        <span class="text-purple-400 font-bold">
                          {language === "en" && activeTrackedOrder.estimatedDeliveryEn
                            ? activeTrackedOrder.estimatedDeliveryEn
                            : language === "ru" && activeTrackedOrder.estimatedDeliveryRu
                            ? activeTrackedOrder.estimatedDeliveryRu
                            : activeTrackedOrder.estimatedDelivery}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 4: SELLER FULFILLMENT SETTINGS */}
        {activeTab === "seller" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            class="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900 border border-amber-500/30 space-y-6 shadow-2xl"
          >
            <div class="flex items-center gap-3 pb-4 border-b border-slate-800">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Store class="w-6 h-6" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-white">{t("delivery_map.seller_title")}</h2>
                <p class="text-xs text-slate-400">{t("delivery_map.seller_subtitle")}</p>
              </div>
            </div>

            <div class="space-y-4">
              <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                {t("delivery_map.seller_step_1")}
              </label>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => setSellerFulfillmentOption("pickup")}
                  class={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    sellerFulfillmentOption === "pickup"
                      ? "bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <MapPin class="w-6 h-6 text-amber-400 mb-2" />
                  <h4 class="font-bold text-sm text-white">{t("delivery_map.seller_option_pickup")}</h4>
                  <p class="text-[11px] text-slate-400 mt-1">{t("delivery_map.seller_option_pickup_desc")}</p>
                </div>

                <div
                  onClick={() => setSellerFulfillmentOption("home")}
                  class={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    sellerFulfillmentOption === "home"
                      ? "bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <Truck class="w-6 h-6 text-amber-400 mb-2" />
                  <h4 class="font-bold text-sm text-white">{t("delivery_map.seller_option_home")}</h4>
                  <p class="text-[11px] text-slate-400 mt-1">{t("delivery_map.seller_option_home_desc")}</p>
                </div>

                <div
                  onClick={() => setSellerFulfillmentOption("both")}
                  class={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    sellerFulfillmentOption === "both"
                      ? "bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <Sparkles class="w-6 h-6 text-amber-400 mb-2" />
                  <h4 class="font-bold text-sm text-white">{t("delivery_map.seller_option_both")}</h4>
                  <p class="text-[11px] text-slate-400 mt-1">{t("delivery_map.seller_option_both_desc")}</p>
                </div>
              </div>
            </div>

            <div class="space-y-2 pt-4 border-t border-slate-800">
              <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                {t("delivery_map.seller_step_2")}
              </label>
              <select
                value={sellerHubId}
                onChange={(e) => setSellerHubId(e.target.value)}
                class="w-full py-3 px-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-medium focus:outline-none focus:border-amber-500"
              >
                {pickupPoints.map((rawPt) => {
                  const pt = getLocalizedPickupPoint(rawPt, language);
                  return (
                    <option key={pt.id} value={pt.id}>
                      {pt.regionName} — {pt.name} ({pt.address})
                    </option>
                  );
                })}
              </select>
            </div>

            <Button
              onClick={handleSaveSellerSettings}
              class="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20"
            >
              {t("delivery_map.btn_save_seller_settings")}
            </Button>
          </motion.div>
        )}

      </div>
    </div>
  );
}

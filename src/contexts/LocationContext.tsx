import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { uzbekistanRegions, getRegionByName, RegionData } from "@/data/locations";

interface LocationContextType {
  selectedRegion: string;
  selectedCity: string;
  regionData: RegionData;
  deliveryCost: number;
  estimatedDays: string;
  setLocation: (region: string, city: string) => void;
  openLocationModal: () => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
}

const DEFAULT_REGION = "Toshkent shahri";
const DEFAULT_CITY = "Yunusobod tumani";

const LocationContext = createContext<LocationContextType>({
  selectedRegion: DEFAULT_REGION,
  selectedCity: DEFAULT_CITY,
  regionData: uzbekistanRegions[0],
  deliveryCost: 0,
  estimatedDays: "Bugun yoki 1 kun",
  setLocation: () => {},
  openLocationModal: () => {},
  isModalOpen: false,
  setIsModalOpen: () => {},
});

export const useLocationContext = () => useContext(LocationContext);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selectedRegion, setSelectedRegion] = useState<string>(DEFAULT_REGION);
  const [selectedCity, setSelectedCity] = useState<string>(DEFAULT_CITY);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pc_builder_user_location");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.region && parsed.city) {
          setSelectedRegion(parsed.region);
          setSelectedCity(parsed.city);
        }
      }
    } catch (e) {
      console.error("Failed to load user location from local storage", e);
    }
  }, []);

  const setLocation = (region: string, city: string) => {
    setSelectedRegion(region);
    setSelectedCity(city);
    try {
      localStorage.setItem("pc_builder_user_location", JSON.stringify({ region, city }));
    } catch (e) {
      console.error("Failed to save user location to local storage", e);
    }
  };

  const openLocationModal = () => {
    setIsModalOpen(true);
  };

  const regionData = getRegionByName(selectedRegion);

  return (
    <LocationContext.Provider
      value={{
        selectedRegion,
        selectedCity,
        regionData,
        deliveryCost: regionData.deliveryCost,
        estimatedDays: regionData.estimatedDays,
        setLocation,
        openLocationModal,
        isModalOpen,
        setIsModalOpen,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

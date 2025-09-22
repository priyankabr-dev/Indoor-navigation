import IndoorMapWrapper from "@/components/IndoorMapWrapper";
import MobileRouteDetails from "@/components/MobileRouteDetails";
import Toolbar from "@/components/Toolbar";
import useMapData from "@/hooks/useMapData";
import { createContext, useEffect, useState } from "react";
import { isDesktop, isMobile } from "react-device-detect";
import { MapDataContextType, Navigation, NavigationContextType } from "../utils/types";
// import Sidebar from "@/components/Sidebar";

export const NavigationContext = createContext<NavigationContextType | null>(null);
export const MapDataContext = createContext<MapDataContextType | null>(null);

function Map() {
  const mapData = useMapData(); // Make sure this returns objects with id = vertices.id

  // Default start room: pick the first object as valid start
  const defaultStart = mapData.objects[0]?.id || "";
  const [navigation, setNavigation] = useState<Navigation>({
    start: defaultStart,
    end: "", // we will use local endRoom in IndoorMapWrapper
  });
  const [isEditMode, setIsEditMode] = useState(false);

  const navigationValue: NavigationContextType = {
    navigation,
    setNavigation,
    isEditMode,
    setIsEditMode,
  };

  useEffect(() => {
    // update search params when start changes
    // optional
  }, [navigation.start]);

  return (
    <MapDataContext.Provider value={mapData}>
      <NavigationContext.Provider value={navigationValue}>
        <div className="flex bg-gray-100 text-gray-800 relative overflow-hidden w-full h-screen">
          {/* {isDesktop && } */}
          <main className={`flex w-full ${isDesktop ? "-ml-96" : ""} justify-center flex-grow flex-col md:p-10 p-2 transition-all duration-150 ease-in lg:ml-0`}>
            <Toolbar />
            <div className="center w-full h-full">
              <IndoorMapWrapper />
            </div>
          </main>
          {isMobile && <MobileRouteDetails />}
        </div>
      </NavigationContext.Provider>
    </MapDataContext.Provider>
  );
}

export default Map;

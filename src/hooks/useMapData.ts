import { useState, useEffect, useCallback } from "react";
import { ObjectItem, Category, Beacon, MapDataContextType } from "@/utils/types";

function useMapData(): MapDataContextType {
  const [objects, setObjects] = useState<ObjectItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [beacons, setBeacons] = useState<Beacon[]>([]);

  // Fetch all map data (rooms, categories, beacons)
  const refetchData = useCallback(() => {
    // Fetch rooms
    fetch("http://localhost:5000/rooms")
      .then((res) => res.json())
      .then((data) => setObjects(data))
      .catch((err) => console.error("Error fetching rooms:", err));

    // Fetch categories (adjust endpoint if you have one)
    fetch("http://localhost:5000/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Error fetching categories:", err));

    // Fetch beacons (optional, adjust endpoint)
    fetch("http://localhost:5000/beacons")
      .then((res) => res.json())
      .then((data) => setBeacons(data))
      .catch((err) => console.error("Error fetching beacons:", err));
  }, []);

  useEffect(() => {
    refetchData();
  }, [refetchData]);

  return {
    objects,
    categories,
    beacons,
    refetchData,
  };
}

export default useMapData;

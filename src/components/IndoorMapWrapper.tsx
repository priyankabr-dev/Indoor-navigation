import React, { useContext, useState, useEffect } from "react";
import { isMobile } from "react-device-detect";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { NavigationContext } from "../pages/Map";
import "../styles/map.css";
import { NavigationContextType } from "../utils/types";
import MapBackground from "./IndoorMap/MapBackground";
import Controls from "./MapControls";
import ObjectDetailsModal from "./Modals/ObjectDetailsModal";
import { toast } from "react-toastify";
import { graph, DijkstraCalculator } from "@/algorithms/dijkstra";
import { graphData } from "@/store/graphData";

function IndoorMapWrapper() {
  const { navigation, setNavigation } = useContext(
    NavigationContext
  ) as NavigationContextType;

  const [modalOpen, setModalOpen] = useState(false);
  const [object] = useState<any>({});
  const [endRoom, setEndRoom] = useState<string>("");
  const [path, setPath] = useState<string[]>([]);
  const [dynamicGraphData, setDynamicGraphData] = useState(graphData);

  useEffect(() => {
    fetch("http://localhost:5000/rooms")
      .then((res) => res.json())
      .then((data) => {
        setDynamicGraphData(data);
        rebuildGraph(data);
      })
      .catch((err) => console.error("Error fetching rooms:", err));
  }, []);

  const rebuildGraph = (data: any) => {
    const newGraph = new DijkstraCalculator();
    data.vertices.forEach((v: any) => newGraph.addVertex(v.id));
    data.edges.forEach((e: any) => {
      const from = data.vertices.find((v: any) => v.id === e.from);
      const to = data.vertices.find((v: any) => v.id === e.to);
      if (from && to) {
        const dx = to.cx - from.cx;
        const dy = to.cy - from.cy;
        const length = Math.sqrt(dx * dx + dy * dy);
        newGraph.addEdge(e.from, e.to, length);
      }
    });
    graph.replaceGraph(newGraph);
  };

  useEffect(() => {
    if (path.length > 1) {
      const polyline = document.getElementById(
        "animatedPath"
      ) as unknown as SVGPolylineElement;
      if (polyline) {
        const length = polyline.getTotalLength();
        polyline.style.strokeDasharray = String(length);
        polyline.style.strokeDashoffset = String(length);

        const animation = polyline.animate(
          [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
          { duration: 2000, easing: "linear", fill: "forwards" }
        );

        animation.onfinish = () => {
          polyline.style.strokeDasharray = "6,6";
          polyline.style.strokeDashoffset = "0";
          polyline.animate(
            [{ strokeDashoffset: 0 }, { strokeDashoffset: -12 }],
            { duration: 800, iterations: Infinity, easing: "linear" }
          );
        };
      }
    }
  }, [path]);

  const handleNavigationClick = () => {
    if (!navigation.start || !endRoom) {
      toast.error("Please select a start and end room");
      return;
    }
    const shortestPath = graph.calculateShortestPath(
      navigation.start,
      endRoom
    );
    if (!shortestPath.length) {
      toast.error("No path found");
    } else {
      setPath(shortestPath);
      setModalOpen(false);
    }
  };

// Inside IndoorMapWrapper.tsx, replace your current handleAddRoom with this:

const handleAddRoom = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = e.target as any;

  // Force ID to start with "m"
  let id = form.id.value.trim().toLowerCase();
  if (!id.startsWith("m")) id = `m${id}`;

  const objectName = form.objectName.value.trim();
  const cx = parseFloat(form.cx.value);
  const cy = parseFloat(form.cy.value);

  if (!id || !objectName || isNaN(cx) || isNaN(cy)) {
    toast.error("Please fill all fields correctly");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, objectName, cx, cy }),
    });

    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to add room");
      return;
    }

    setDynamicGraphData((prev) => {
      const newRoom = { id, objectName, cx, cy };
      const doorId = `d${id}`; // Door node
      const newDoor = { id: doorId, objectName: null, cx, cy: 150 };

      const newVertices = [...prev.vertices, newRoom, newDoor];
      const newEdges = [...prev.edges];

      // Room → Door
      newEdges.push({ id: `${id}_to_${doorId}`, from: id, to: doorId });

      // Find nearest corridor node
      const corridorNodes = prev.vertices.filter(
        (v) => (v.id.startsWith("c") || v.id.startsWith("d")) && v.id !== doorId
      );

      let nearest = corridorNodes[0];
      let minDist = Infinity;
      corridorNodes.forEach((v) => {
        const dx = v.cx - newDoor.cx;
        const dy = v.cy - newDoor.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          nearest = v;
        }
      });

      // Door ↔ Nearest corridor (bidirectional)
      newEdges.push({ id: `${doorId}_to_${nearest.id}`, from: doorId, to: nearest.id });
      newEdges.push({ id: `${nearest.id}_to_${doorId}`, from: nearest.id, to: doorId });

      // Rebuild Dijkstra graph
      const newGraph = new DijkstraCalculator();
      newVertices.forEach((v) => newGraph.addVertex(v.id));
      newEdges.forEach((e) => {
        const from = newVertices.find((v) => v.id === e.from);
        const to = newVertices.find((v) => v.id === e.to);
        if (from && to) {
          const dx = to.cx - from.cx;
          const dy = to.cy - from.cy;
          const length = Math.sqrt(dx * dx + dy * dy);
          newGraph.addEdge(e.from, e.to, length);
        }
      });
      graph.replaceGraph(newGraph);

      return { vertices: newVertices, edges: newEdges };
    });

    toast.success(`Room "${objectName}" added!`);
    form.reset();
  } catch (err) {
    console.error(err);
    toast.error("Failed to add room");
  }
};



  return (
    <div className="relative w-full h-full bg-white flex flex-col items-center">
      <div className="flex gap-2 mb-4">
        <select
  value={navigation.start}
  onChange={(e) =>
    setNavigation((prev) => ({ ...prev, start: e.target.value }))
  }
>
  <option value="">Select Start Room</option>
  {dynamicGraphData.vertices
    .filter((v) => v.id.startsWith("m")) // Only meeting rooms
    .map((obj) => (
      <option key={obj.id} value={obj.id}>
        {obj.objectName}
      </option>
    ))}
</select>

<select value={endRoom} onChange={(e) => setEndRoom(e.target.value)}>
  <option value="">Select End Room</option>
  {dynamicGraphData.vertices
    .filter((v) => v.id.startsWith("m")) // Only meeting rooms
    .map((obj) => (
      <option key={obj.id} value={obj.id}>
        {obj.objectName}
      </option>
    ))}
</select>


        <button
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          onClick={handleNavigationClick}
        >
          Find Path
        </button>
      </div>

      <div className="mt-6 p-4 border rounded bg-gray-50  w-100% h-30">
        <h2 className="font-bold mb-2">Add New Room</h2>
        <form onSubmit={handleAddRoom} className="w-full h-10">
          <div className="flex gap-2">
            <input name="id" placeholder="ID" className="border p-1" required />
            <input name="objectName" placeholder="Meeting Rooom " className="border p-1" required />
            <input name="cx" placeholder="X" type="number" className="border p-1 w-20" required />
            <input name="cy" placeholder="Y" type="number" className="border p-1 w-20" required />
            <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded">
              Add
            </button>
          </div>
        </form>
      </div>

      <ObjectDetailsModal
        open={modalOpen}
        object={object}
        onClose={() => setModalOpen(false)}
        objectNavigation={handleNavigationClick}
      />

      <TransformWrapper
        centerOnInit
        minScale={isMobile ? 0.4 : 1}
        doubleClick={{ mode: "reset" }}
        initialScale={isMobile ? 0.4 : 1}
        smooth={true}
        wheel={{ smoothStep: 0.01 }}
      >
        <TransformComponent wrapperClass="bg-white w-full h-full">
          <MapBackground>
            {path.length > 1 && (
              <polyline
                id="animatedPath"
                points={path
                  .map((id) => {
                    const v = dynamicGraphData.vertices.find(
                      (vertex) => vertex.id === id
                    );
                    return v ? `${v.cx},${v.cy}` : "";
                  })
                  .join(" ")}
                fill="none"
                stroke="blue"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {dynamicGraphData.vertices
              .filter((v) => !v.id.startsWith("c") && !v.id.startsWith("d"))
              .map((v) => (
                <g key={v.id}>
                  <circle cx={v.cx} cy={v.cy} r={8} fill="red" stroke="black" strokeWidth={1} />
                  <text x={v.cx} y={v.cy - 12} textAnchor="middle" fontWeight="bold" fontSize="30" fill="black">
                    {v.objectName?.split(" ").pop()}
                  </text>
                </g>
              ))}
          </MapBackground>
        </TransformComponent>
        <Controls />
      </TransformWrapper>
    </div>
  );
}

export default IndoorMapWrapper;

export interface VertexData {
  id: string;
  objectName: string | null;
  cx: number;
  cy: number;
  type?: "room" | "corridor";
}

export interface EdgeData {
  id: string;
  from: string;
  to: string;
}

export interface GraphData {
  vertices: VertexData[];
  edges: { id: string; from: string; to: string }[];
}



// Meeting Rooms (centers calculated from your SVG rects)
export const graphData: GraphData = {
  vertices: [
    // Meeting Rooms
    { id: "m1", objectName: "Meeting Room A", cx: 389.35, cy: 93.26 },
    { id: "m2", objectName: "Meeting Room B", cx: 79.74, cy: 225.78 },
    { id: "m3", objectName: "Meeting Room C", cx: 891.71, cy: 87.24 },
    { id: "m4", objectName: "Meeting Room D", cx: 1059.16, cy: 241.44 },
    { id: "m5", objectName: "Meeting Room E", cx: 1394.06, cy: 89.65 },

    // Corridors
    { id: "c1", objectName: null, cx: 250, cy: 150 },
    { id: "c2", objectName: null, cx: 500, cy: 150 },
    { id: "c3", objectName: null, cx: 800, cy: 150 },
    { id: "c4", objectName: null, cx: 1100, cy: 150 },
    { id: "c5", objectName: null, cx: 1300, cy: 150 },

    // Doors for existing rooms
    { id: "d_m1", objectName: null, cx: 389.35, cy: 150 },
    { id: "d_m2", objectName: null, cx: 79.74, cy: 150 },
    { id: "d_m3", objectName: null, cx: 891.71, cy: 150 },
    { id: "d_m4", objectName: null, cx: 1059.16, cy: 150 },
    { id: "d_m5", objectName: null, cx: 1394.06, cy: 150 },

    // Extra corridor points for better connectivity
    { id: "c6", objectName: null, cx: 300, cy: 180 },
    { id: "c7", objectName: null, cx: 600, cy: 180 },
    { id: "c8", objectName: null, cx: 900, cy: 180 },
    { id: "c9", objectName: null, cx: 1200, cy: 180 },
    { id: "c10", objectName: null, cx: 1400, cy: 180 },
  ],
  edges: [
    // Room → Door
    { id: "m1_to_d_m1", from: "m1", to: "d_m1" },
    { id: "m2_to_d_m2", from: "m2", to: "d_m2" },
    { id: "m3_to_d_m3", from: "m3", to: "d_m3" },
    { id: "m4_to_d_m4", from: "m4", to: "d_m4" },
    { id: "m5_to_d_m5", from: "m5", to: "d_m5" },

    // Corridor connections (linear)
    { id: "d_m2_to_c1", from: "d_m2", to: "c1" },
    { id: "c1_to_d_m1", from: "c1", to: "d_m1" },
    { id: "d_m1_to_c2", from: "d_m1", to: "c2" },
    { id: "c2_to_c3", from: "c2", to: "c3" },
    { id: "c3_to_d_m3", from: "c3", to: "d_m3" },
    { id: "d_m3_to_d_m4", from: "d_m3", to: "d_m4" },
    { id: "d_m4_to_c4", from: "d_m4", to: "c4" },
    { id: "c4_to_c5", from: "c4", to: "c5" },
    { id: "c5_to_d_m5", from: "c5", to: "d_m5" },

    // Extra corridor connections
    { id: "c1_to_c6", from: "c1", to: "c6" },
    { id: "c2_to_c7", from: "c2", to: "c7" },
    { id: "c3_to_c8", from: "c3", to: "c8" },
    { id: "c4_to_c9", from: "c4", to: "c9" },
    { id: "c5_to_c10", from: "c5", to: "c10" },

    // Bidirectional for corridors
    { id: "c6_to_c1", from: "c6", to: "c1" },
    { id: "c7_to_c2", from: "c7", to: "c2" },
    { id: "c8_to_c3", from: "c8", to: "c3" },
    { id: "c9_to_c4", from: "c9", to: "c4" },
    { id: "c10_to_c5", from: "c10", to: "c5" },
  ],
};

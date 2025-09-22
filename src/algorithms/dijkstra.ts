import { graphData, VertexData } from "@/store/graphData";

type NodeId = string;

interface Node {
  id: NodeId;
  priority: number;
}

class PriorityQueue {
  values: Node[];

  constructor() {
    this.values = [];
  }

  enqueue(id: NodeId, priority: number) {
    const newNode: Node = { id, priority };
    this.values.push(newNode);
    this.bubbleUp();
  }

  bubbleUp() {
    let idx = this.values.length - 1;
    const element = this.values[idx];
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      const parent = this.values[parentIdx];
      if (element.priority >= parent.priority) break;
      this.values[parentIdx] = element;
      this.values[idx] = parent;
      idx = parentIdx;
    }
  }

  dequeue() {
    const min = this.values[0];
    const end = this.values.pop();
    if (this.values.length > 0 && end) {
      this.values[0] = end;
      this.sinkDown();
    }
    return min;
  }

  sinkDown() {
    let idx = 0;
    const length = this.values.length;
    const element = this.values[0];

    while (true) {
      const leftChildIdx = 2 * idx + 1;
      const rightChildIdx = 2 * idx + 2;
      let swap: number | null = null;

      if (leftChildIdx < length) {
        const leftChild = this.values[leftChildIdx];
        if (leftChild.priority < element.priority) {
          swap = leftChildIdx;
        }
      }
      if (rightChildIdx < length) {
        const rightChild = this.values[rightChildIdx];
        if (
          (swap === null && rightChild.priority < element.priority) ||
          (swap !== null &&
            rightChild.priority < this.values[swap].priority)
        ) {
          swap = rightChildIdx;
        }
      }
      if (swap === null) break;
      this.values[idx] = this.values[swap];
      this.values[swap] = element;
      idx = swap;
    }
  }
}

export class DijkstraCalculator {
  adjacencyList: { [key: NodeId]: { id: NodeId; weight: number }[] };

  constructor() {
    this.adjacencyList = {};
  }

  addVertex(vertex: NodeId) {
    if (!this.adjacencyList[vertex]) this.adjacencyList[vertex] = [];
  }

  addEdge(vertex1: NodeId, vertex2: NodeId, weight = 1) {
    this.adjacencyList[vertex1].push({ id: vertex2, weight });
    this.adjacencyList[vertex2].push({ id: vertex1, weight });
  }

  calculateShortestPath(start: NodeId, finish: NodeId): string[] {
    const nodes = new PriorityQueue();
    const distances: { [key: NodeId]: number } = {};
    const previous: { [key: NodeId]: NodeId } = {};
    const path: string[] = [];
    let smallest: string | null = null;

    for (const vertex in this.adjacencyList) {
      if (vertex === start) {
        distances[vertex] = 0;
        nodes.enqueue(vertex, 0);
      } else {
        distances[vertex] = Infinity;
        nodes.enqueue(vertex, Infinity);
      }
      previous[vertex] = "";
    }

    while (nodes.values.length) {
      smallest = nodes.dequeue().id;

      if (smallest === finish) {
        while (smallest) {
          path.push(smallest);
          smallest = previous[smallest] || null;
        }
        break;
      }

      if (smallest && distances[smallest] !== Infinity) {
        for (const neighbor of this.adjacencyList[smallest]) {
          const candidate = distances[smallest] + neighbor.weight;
          const nextNeighbor = neighbor.id;
          if (candidate < distances[nextNeighbor]) {
            distances[nextNeighbor] = candidate;
            previous[nextNeighbor] = smallest;
            nodes.enqueue(nextNeighbor, candidate);
          }
        }
      }
    }

    return path.reverse();
  }

   replaceGraph(newGraph: DijkstraCalculator) {
  this.adjacencyList = newGraph.adjacencyList;
  }
}

export const graph = new DijkstraCalculator();

// Build graph from graphData
graphData.vertices.forEach((vertex) => {
  graph.addVertex(vertex.id);
});

graphData.edges.forEach((edge) => {
  const { from, to } = edge;
  const fromVertex = graphData.vertices.find((v) => v.id === from);
  const toVertex = graphData.vertices.find((v) => v.id === to);
  if (fromVertex && toVertex) {
    const length = calculateDistance(fromVertex, toVertex);
    graph.addEdge(from, to, length);
  }
});

function calculateDistance(v1: VertexData, v2: VertexData) {
  const dx = v2.cx - v1.cx;
  const dy = v2.cy - v1.cy;
  return Math.sqrt(dx * dx + dy * dy);
}

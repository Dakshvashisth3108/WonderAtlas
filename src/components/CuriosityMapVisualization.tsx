import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useNavigate } from "react-router";

interface Node {
  id: string;
  name: string;
  type: string;
  description: string;
  howToExplore: string;
  shortDescription?: string;
}

interface Edge {
  source: string;
  target: string;
}

interface MapData {
  nodes: Node[];
  edges: Edge[];
}

interface CuriosityMapVisualizationProps {
  data: MapData;
}

export default function CuriosityMapVisualization({ data }: CuriosityMapVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const [hoveredNodePos, setHoveredNodePos] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const navigate = useNavigate();

  useEffect(() => {
    const updateDimensions = () => {
      const width = Math.min(window.innerWidth - 64, 1200);
      const height = Math.min(window.innerHeight - 300, 700);
      setDimensions({ width, height });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const { width, height } = dimensions;
    const padding = 80;
    const boundedWidth = width - padding * 2;
    const boundedHeight = height - padding * 2;

    const g = svg.append("g").attr("transform", `translate(${padding},${padding})`);

    // Create zoom behavior with constraints
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 2.5])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Create simulation with bounded space
    const simulation = d3.forceSimulation(data.nodes as any)
      .force("link", d3.forceLink(data.edges)
        .id((d: any) => d.id)
        .distance(140))
      .force("charge", d3.forceManyBody().strength(-350))
      .force("center", d3.forceCenter(boundedWidth / 2, boundedHeight / 2))
      .force("collision", d3.forceCollide().radius(65))
      .force("boundary", (alpha) => {
        data.nodes.forEach((node: any) => {
          if (node.x < 0) node.x = 0;
          if (node.x > boundedWidth) node.x = boundedWidth;
          if (node.y < 0) node.y = 0;
          if (node.y > boundedHeight) node.y = boundedHeight;
        });
      });

    // Create links
    const link = g.append("g")
      .selectAll("line")
      .data(data.edges)
      .join("line")
      .attr("stroke", "#94a3b8")
      .attr("stroke-opacity", 0.4)
      .attr("stroke-width", 2);

    // Create nodes
    const node = g.append("g")
      .selectAll("g")
      .data(data.nodes)
      .join("g")
      .style("cursor", "pointer")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any);

    // Add circles to nodes
    node.append("circle")
      .attr("r", 40)
      .attr("fill", (d: any) => d.type === "original" ? "#3b82f6" : "#8b5cf6")
      .attr("stroke", "#fff")
      .attr("stroke-width", 3)
      .style("filter", "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))")
      .on("click", (event, d: any) => {
        event.stopPropagation();
        setSelectedNode(d);
      })
      .on("mouseenter", (event, d: any) => {
        const rect = svgRef.current?.getBoundingClientRect();
        if (rect) {
          setHoveredNode(d);
          setHoveredNodePos({
            x: event.pageX - rect.left,
            y: event.pageY - rect.top,
          });
        }
      })
      .on("mouseleave", () => {
        setHoveredNode(null);
      });

    // Add text to nodes with proper wrapping and overflow handling
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", 0)
      .attr("font-size", "12px")
      .attr("font-weight", "600")
      .attr("fill", "currentColor")
      .style("pointer-events", "none")
      .each(function(d: any) {
        const text = d3.select(this);
        const words = d.name.split(/\s+/);
        const maxCharsPerLine = 10;
        const lines: string[] = [];
        let currentLine = "";

        // Wrap text into lines based on character count
        words.forEach((word: string) => {
          if ((currentLine + word).length > maxCharsPerLine && currentLine) {
            lines.push(currentLine.trim());
            currentLine = word;
          } else {
            currentLine += (currentLine ? " " : "") + word;
          }
        });
        if (currentLine) lines.push(currentLine.trim());

        // Limit to 3 lines max, but allow overflow gracefully
        const displayLines = lines.slice(0, 3);
        const lineHeight = 13;
        const totalHeight = displayLines.length * lineHeight;
        const startY = -(totalHeight / 2) + lineHeight / 2;

        text.selectAll("tspan").remove();
        displayLines.forEach((line, i) => {
          text.append("tspan")
            .text(line)
            .attr("x", 0)
            .attr("y", startY + i * lineHeight);
        });
      });

    // Update positions on simulation tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Click outside to deselect
    svg.on("click", () => setSelectedNode(null));

  }, [data, dimensions]);

  return (
    <div className="relative">
      <div className="border-2 border-purple-300 dark:border-purple-600 rounded-xl p-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 shadow-lg">
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          className="rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 w-full"
        />
      </div>
      
      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="absolute pointer-events-none"
            style={{
              left: `${hoveredNodePos.x + 60}px`,
              top: `${hoveredNodePos.y - 20}px`,
            }}
          >
            <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-600 rounded-lg px-3 py-2 shadow-lg max-w-xs text-xs">
              <p className="font-semibold text-foreground mb-1">{hoveredNode.name}</p>
              <p className="text-muted-foreground">{hoveredNode.shortDescription || hoveredNode.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute top-4 right-4 max-w-sm"
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{selectedNode.name}</CardTitle>
                    <CardDescription className="text-xs mt-1">
                      {selectedNode.type === "original" ? "Your Interest" : "New Discovery"}
                    </CardDescription>
                  </div>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold mb-1">Why this fits you:</p>
                  <p className="text-muted-foreground">{selectedNode.description}</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">How to explore it:</p>
                  <p className="text-muted-foreground">{selectedNode.howToExplore}</p>
                </div>
                <Button
                  onClick={() => {
                    const nicheId = selectedNode.name.toLowerCase().replace(/\\s+/g, "-");
                    navigate(`/roadmap/${nicheId}`);
                  }}
                  className="w-full mt-2"
                  size="sm"
                >
                  View Roadmap
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-blue-500" />
          <span className="text-muted-foreground">Your Interests</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-purple-500" />
          <span className="text-muted-foreground">New Discoveries</span>
        </div>
      </div>
    </div>
  );
}
import { useRef } from "react";
import { useDrop } from "react-dnd";
import { TacticalMarker, DragItem, MarkerType } from "../../../types/map";
import { CanvasMarker } from "./CanvasMarker";

interface TacticalCanvasProps {
  markers: TacticalMarker[];
  onDropMarker: (type: MarkerType, x: number, y: number, existingId?: string) => void;
  selectedMarkerId: string | null;
  onSelectMarker: (marker: TacticalMarker | null) => void;
  backgroundImage: string | null;
  showGrid: boolean;
}

export function TacticalCanvas({
  markers,
  onDropMarker,
  selectedMarkerId,
  onSelectMarker,
  backgroundImage,
  showGrid,
}: TacticalCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const [, dropRef] = useDrop(
    () => ({
      accept: "MARKER",
      drop: (item: DragItem, monitor) => {
        if (!canvasRef.current) return;
        const offset = monitor.getClientOffset();
        if (!offset) return;

        const canvasRect = canvasRef.current.getBoundingClientRect();
        const x = offset.x - canvasRect.left;
        const y = offset.y - canvasRect.top;

        onDropMarker(item.markerType, x, y, item.id);
      },
    }),
    [onDropMarker]
  );

  return (
    <div
      ref={(node) => {
        canvasRef.current = node;
        dropRef(node);
      }}
      className={`relative w-full h-full overflow-hidden bg-[#0A120D] ${
        showGrid ? "bg-[linear-gradient(to_right,#1f3b28_1px,transparent_1px),linear-gradient(to_bottom,#1f3b28_1px,transparent_1px)] bg-[size:40px_40px]" : ""
      }`}
      onClick={() => onSelectMarker(null)}
    >
      {/* Background Image */}
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt="Tactical Map"
          className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none mix-blend-luminosity"
        />
      )}

      {/* Grid Overlay Text */}
      {showGrid && (
        <div className="absolute top-2 left-2 text-[#3b6647] font-mono text-xs font-bold tracking-widest pointer-events-none select-none">
          LAT: 34.0522° N / LNG: 118.2437° W
        </div>
      )}

      {/* Markers */}
      {markers.map((marker) => (
        <CanvasMarker
          key={marker.id}
          marker={marker}
          isSelected={selectedMarkerId === marker.id}
          onClick={onSelectMarker}
        />
      ))}

      {/* Placeholder Text */}
      {!backgroundImage && markers.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center space-y-4 text-muted-foreground/50">
            <div className="w-16 h-16 border-2 border-dashed border-muted-foreground/30 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">+</span>
            </div>
            <p className="tracking-widest uppercase font-mono text-sm">Upload Tactical Map or Drag Units Here</p>
          </div>
        </div>
      )}
    </div>
  );
}

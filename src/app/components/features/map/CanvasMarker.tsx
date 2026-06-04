import { useDrag } from "react-dnd";
import { Shield, AlertTriangle, Target, MapPin, Zap } from "lucide-react";
import { TacticalMarker, MarkerType } from "../../../types/map";

interface CanvasMarkerProps {
  marker: TacticalMarker;
  isSelected: boolean;
  onClick: (marker: TacticalMarker) => void;
}

const getIconForType = (type: MarkerType) => {
  switch (type) {
    case "friendly_base": return <Shield className="w-6 h-6 text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />;
    case "enemy_area": return <AlertTriangle className="w-6 h-6 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />;
    case "objective": return <Target className="w-6 h-6 text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" />;
    case "checkpoint": return <MapPin className="w-6 h-6 text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" />;
    case "threat_zone": return <Zap className="w-6 h-6 text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]" />;
    default: return <MapPin className="w-6 h-6 text-gray-500" />;
  }
};

export function CanvasMarker({ marker, isSelected, onClick }: CanvasMarkerProps) {
  const [{ isDragging }, dragRef] = useDrag(() => ({
    type: "MARKER",
    item: { type: "MARKER", markerType: marker.type, id: marker.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }), [marker]);

  return (
    <div
      ref={dragRef as unknown as React.RefObject<HTMLDivElement>}
      onClick={(e) => {
        e.stopPropagation();
        onClick(marker);
      }}
      className={`absolute cursor-grab active:cursor-grabbing transform -translate-x-1/2 -translate-y-1/2 ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
      style={{ left: marker.x, top: marker.y }}
    >
      <div className={`p-1 rounded-full bg-background/50 backdrop-blur-sm border ${isSelected ? 'border-primary ring-2 ring-primary/50' : 'border-border'}`}>
        {getIconForType(marker.type)}
      </div>
      {isSelected && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-popover/90 text-popover-foreground px-2 py-1 rounded text-xs whitespace-nowrap z-10 border border-border backdrop-blur-md">
          {marker.name}
        </div>
      )}
    </div>
  );
}

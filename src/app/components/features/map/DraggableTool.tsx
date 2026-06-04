import { useDrag } from "react-dnd";
import { Shield, AlertTriangle, Target, MapPin, Zap } from "lucide-react";
import { MarkerType } from "../../../types/map";

interface DraggableToolProps {
  type: MarkerType;
  label: string;
}

const getIconForType = (type: MarkerType) => {
  switch (type) {
    case "friendly_base": return <Shield className="w-5 h-5 text-green-500" />;
    case "enemy_area": return <AlertTriangle className="w-5 h-5 text-red-500" />;
    case "objective": return <Target className="w-5 h-5 text-yellow-500" />;
    case "checkpoint": return <MapPin className="w-5 h-5 text-blue-500" />;
    case "threat_zone": return <Zap className="w-5 h-5 text-orange-500" />;
    default: return <MapPin className="w-5 h-5 text-gray-500" />;
  }
};

export function DraggableTool({ type, label }: DraggableToolProps) {
  const [{ isDragging }, dragRef] = useDrag(() => ({
    type: "MARKER",
    item: { type: "MARKER", markerType: type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }), [type]);

  return (
    <div
      ref={dragRef as unknown as React.RefObject<HTMLDivElement>}
      className={`flex items-center gap-3 p-3 bg-card border border-border rounded-md cursor-grab active:cursor-grabbing hover:bg-accent/10 transition-colors ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      {getIconForType(type)}
      <span className="text-sm tracking-wide uppercase">{label}</span>
    </div>
  );
}

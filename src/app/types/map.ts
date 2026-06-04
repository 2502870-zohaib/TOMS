export type MarkerType = 'friendly_base' | 'enemy_area' | 'objective' | 'checkpoint' | 'threat_zone' | 'route_node';

export interface TacticalMarker {
  id: string;
  type: MarkerType;
  lat: number;
  lng: number;
  name: string;
}

export interface DragItem {
  type: string;
  markerType: MarkerType;
  id?: string;
  offsetX?: number;
  offsetY?: number;
}

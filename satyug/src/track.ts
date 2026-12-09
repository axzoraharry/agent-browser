export interface TrackBox {
  label: "person" | "marker";
  source: "shell";
  confidence: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function trackPerson(mark: { x: number; y: number; w: number; h: number }): TrackBox {
  return {
    label: "person",
    source: "shell",
    confidence: 0.91,
    x: mark.x,
    y: mark.y,
    w: mark.w,
    h: mark.h,
  };
}

export function trackMarker(point: { x: number; y: number }): TrackBox {
  return {
    label: "marker",
    source: "shell",
    confidence: 1,
    x: point.x - 18,
    y: point.y - 18,
    w: 36,
    h: 36,
  };
}

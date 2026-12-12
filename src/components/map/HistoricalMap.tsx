import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";

import countriesData from "../../data/geography/countries.json";
import landData from "../../data/geography/region-land.json";
import { cx } from "../../lib/cx";
import type { Place } from "../../types/place";
import { isApproximate, placeCoordinate, projectUnit } from "../../utils/geo";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  cameraForCoordinates,
  clampCamera,
  fitCamera,
  lerpCamera,
  screenPosition,
  unprojectPoint,
  zoomAt,
  type Camera,
} from "../../utils/mapCamera";
import {
  clusterScreenPoints,
  layoutCountryLabels,
  visibleMarkerLabels,
  type CountryLabel,
  type MarkerLabel,
  type ScreenCluster,
} from "../../utils/mapLayout";

/**
 * Local SVG map. This module is loaded only from the map route: the Natural
 * Earth land and border polygons and all projection code stay out of the entry
 * chunk. Country borders and country names are modern, for orientation only.
 */

type Ring = number[][];

/**
 * Border geometry in map units (0..1), not screen pixels. The border layer is
 * drawn once and moved with one SVG transform, so panning and zooming never
 * re-project thousands of points.
 */
const BORDER_STROKE = 1.1
const toUnitPath = (points: number[][]) => {
  let path = "";
  points.forEach(([longitude, latitude], index) => {
    const unit = projectUnit(longitude, latitude);
    path += `${index === 0 ? "M" : "L"}${unit.x.toFixed(6)} ${unit.y.toFixed(6)}`;
  });
  return path;
};

/** Border paths never change; only the parent transform does. */
const BorderPaths = memo(function BorderPaths({
  paths,
}: {
  paths: string[];
}) {
  return (
    <>
      {paths.map((path, index) => (
        <path key={index} d={path} />
      ))}
    </>
  );
});
type Line = number[][];

const PALETTE = countriesData as unknown as {
  borders: Line[];
  labels: CountryLabel[];
};

/** Markers closer than this many CSS pixels are grouped into one cluster. */
const CLUSTER_RADIUS_PX = 42;
const MIN_ZOOM_FACTOR = 0.9;
const MAX_ZOOM_FACTOR = 16;
const ZOOM_STEP = 1.45;

interface MapPlaceData {
  place: Place;
  matchingEvents: number;
  totalEvents: number;
}

interface Props {
  places: MapPlaceData[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
}

const coordinateOf = (place: Place) => {
  const point = placeCoordinate(place);
  return point ? { latitude: point.latitude, longitude: point.longitude } : null;
};

export default function HistoricalMap({
  places,
  selectedPlaceId,
  onSelectPlace,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: MAP_WIDTH, height: MAP_HEIGHT });
  const [dragging, setDragging] = useState(false);
  // Places of the last chosen cluster, shown as a list so every one of them
  // stays reachable even when their markers sit on top of each other.
  const [expandedPlaces, setExpandedPlaces] = useState<string[] | null>(null);

  const coordinates = useMemo(
    () =>
      places
        .map((entry) => coordinateOf(entry.place))
        .filter((point): point is { latitude: number; longitude: number } =>
          Boolean(point),
        ),
    [places],
  );

  const fit = useMemo(() => fitCamera(coordinates), [coordinates]);
  const fitKey = `${fit.lon.toFixed(4)}:${fit.lat.toFixed(4)}:${fit.scale.toFixed(2)}`;
  const [view, setView] = useState<{ camera: Camera; fitKey: string }>({
    camera: fit,
    fitKey,
  });
  // A new visible set means a new fitted view; keep the camera on the data.
  if (view.fitKey !== fitKey) setView({ camera: fit, fitKey });

  const camera = view.camera;
  const cameraRef = useRef(camera);
  const minScale = fit.scale * MIN_ZOOM_FACTOR;
  const maxScale = fit.scale * MAX_ZOOM_FACTOR;
  const limitsRef = useRef({ minScale, maxScale });

  // Event handlers read the newest camera and limits from refs, never stale.
  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);
  useEffect(() => {
    limitsRef.current = { minScale, maxScale };
  }, [minScale, maxScale]);

  const setCamera = useCallback(
    (next: Camera | ((current: Camera) => Camera)) => {
      setView((current) => ({
        ...current,
        camera: typeof next === "function" ? next(current.camera) : next,
      }));
    },
    [],
  );

  // --- Sizing -------------------------------------------------------------
  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pxPerUnit = size.width > 0 ? size.width / MAP_WIDTH : 1;
  // A phone-sized map has room for the dots, the country names and the chosen
  // place name — not for every place name at once.
  const compact = size.width < 480;

  // --- Animated zoom ------------------------------------------------------
  const animationRef = useRef<number | null>(null);
  const reduceMotionRef = useRef(false);
  useEffect(() => {
    reduceMotionRef.current =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const stopAnimation = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const animateTo = useCallback(
    (target: Camera) => {
      stopAnimation();
      const { minScale: min, maxScale: max } = limitsRef.current;
      const clamped = clampCamera(target, min, max);
      if (reduceMotionRef.current || typeof requestAnimationFrame !== "function") {
        setCamera(clamped);
        return;
      }
      const from = cameraRef.current;
      const started = performance.now();
      const duration = 220;
      const step = (now: number) => {
        const t = Math.min(1, (now - started) / duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setCamera(lerpCamera(from, clamped, eased));
        animationRef.current = t < 1 ? requestAnimationFrame(step) : null;
      };
      animationRef.current = requestAnimationFrame(step);
    },
    [setCamera, stopAnimation],
  );

  useEffect(() => stopAnimation, [stopAnimation]);

  // --- Projection ---------------------------------------------------------
  const project = useCallback(
    (longitude: number, latitude: number) =>
      screenPosition(longitude, latitude, camera),
    [camera],
  );

  const graticule = useMemo(() => {
    const lines: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }> = [];
    const step = 5;
    for (let longitude = -180; longitude <= 180; longitude += step) {
      const point = project(longitude, 45);
      if (point.x < -50 || point.x > MAP_WIDTH + 50) continue;
      lines.push({
        key: `lon-${longitude}`,
        x1: point.x,
        y1: 0,
        x2: point.x,
        y2: MAP_HEIGHT,
      });
    }
    for (let latitude = 0; latitude <= 70; latitude += step) {
      const point = project(45, latitude);
      if (point.y < -50 || point.y > MAP_HEIGHT + 50) continue;
      lines.push({
        key: `lat-${latitude}`,
        x1: 0,
        y1: point.y,
        x2: MAP_WIDTH,
        y2: point.y,
      });
    }
    return lines;
  }, [project]);

  const toPath = useCallback(
    (points: number[][], close: boolean) => {
      let path = "";
      points.forEach(([longitude, latitude], index) => {
        const point = project(longitude, latitude);
        path += `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      });
      return close ? `${path}Z` : path;
    },
    [project],
  );

  const landPaths = useMemo(
    () => (landData.rings as Ring[]).map((ring) => toPath(ring, true)),
    [toPath],
  );
  const borderPaths = useMemo(
    () => PALETTE.borders.map((line) => toUnitPath(line)),
    [],
  );
  const borderTransform = useMemo(() => {
    const center = projectUnit(camera.lon, camera.lat);
    const translateX = MAP_WIDTH / 2 - center.x * camera.scale;
    const translateY = MAP_HEIGHT / 2 - center.y * camera.scale;
    return `translate(${translateX.toFixed(3)} ${translateY.toFixed(3)}) scale(${camera.scale.toFixed(3)})`;
  }, [camera.lon, camera.lat, camera.scale]);

  // --- Clusters -----------------------------------------------------------
  const clusterRadiusUnits = CLUSTER_RADIUS_PX / pxPerUnit;
  const clusters = useMemo(() => {
    const points = places.flatMap((entry) => {
      const coordinate = coordinateOf(entry.place);
      if (!coordinate) return [];
      const point = screenPosition(
        coordinate.longitude,
        coordinate.latitude,
        camera,
      );
      return [{ id: entry.place.id, x: point.x, y: point.y }];
    });
    return clusterScreenPoints(points, clusterRadiusUnits);
  }, [places, camera, clusterRadiusUnits]);

  const placeById = useMemo(
    () => new Map(places.map((entry) => [entry.place.id, entry])),
    [places],
  );

  const orderedClusters = useMemo(
    () => [...clusters].sort((a, b) => a.x - b.x),
    [clusters],
  );

  const markerLabels = useMemo<MarkerLabel[]>(() => {
    const items: MarkerLabel[] = [];
    orderedClusters.forEach((cluster, index) => {
      const entries = cluster.ids
        .map((id) => placeById.get(id))
        .filter((entry): entry is MapPlaceData => Boolean(entry));
      if (entries.length === 0) return;
      const selectedEntry = entries.find(
        (entry) => entry.place.id === selectedPlaceId,
      );
      items.push({
        id: cluster.id,
        x: cluster.x,
        y: cluster.y,
        text:
          entries.length === 1
            ? entries[0].place.name
            : (selectedEntry?.place.name ??
              `${entries.length.toLocaleString("fa-IR")} مکان`),
        below: index % 2 === 0,
        selected: Boolean(selectedEntry),
        priority: entries.reduce(
          (sum, entry) => sum + entry.matchingEvents,
          0,
        ),
      });
    });
    return items;
  }, [orderedClusters, placeById, selectedPlaceId]);

  const shownMarkerLabels = useMemo(
    () => visibleMarkerLabels(markerLabels, pxPerUnit),
    [markerLabels, pxPerUnit],
  );

  const labelById = useMemo(
    () => new Map(markerLabels.map((label) => [label.id, label])),
    [markerLabels],
  );

  const labels = useMemo(
    () =>
      layoutCountryLabels(PALETTE.labels, {
        camera,
        fitScale: fit.scale,
        project,
        pxPerUnit,
        obstacles: clusters.flatMap((cluster) => {
          const label = compact ? undefined : labelById.get(cluster.id);
          const dot = 26 / pxPerUnit;
          const items = [
            { x: cluster.x, y: cluster.y, w: dot, h: dot },
          ];
          if (label) {
            const w = (label.text.length * 7 + 14) / pxPerUnit;
            const h = 18 / pxPerUnit;
            items.push({
              x: cluster.x,
              y: cluster.y + (label.below ? 27 : -27) / pxPerUnit,
              w,
              h,
            });
          }
          return items;
        }),
        width: MAP_WIDTH,
        height: MAP_HEIGHT,
      }),
    [camera, fit, project, pxPerUnit, clusters, labelById, compact],
  );

  // --- Pointer interaction ------------------------------------------------
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    camera: Camera;
    moved: boolean;
  } | null>(null);
  const pinchRef = useRef<{
    distance: number;
    midX: number;
    midY: number;
    camera: Camera;
  } | null>(null);

  const pointFromClient = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 };
    return {
      x: ((clientX - rect.left) / rect.width) * MAP_WIDTH,
      y: ((clientY - rect.top) / rect.height) * MAP_HEIGHT,
    };
  };

  const beginPinch = () => {
    const values = [...pointersRef.current.values()];
    if (values.length < 2) return;
    const [first, second] = values;
    pinchRef.current = {
      distance: Math.max(Math.hypot(second.x - first.x, second.y - first.y), 1),
      midX: (first.x + second.x) / 2,
      midY: (first.y + second.y) / 2,
      camera: cameraRef.current,
    };
    dragRef.current = null;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    stopAnimation();
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointersRef.current.size === 2) {
      beginPinch();
      return;
    }
    if (pointersRef.current.size > 2) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      camera: cameraRef.current,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    const pinch = pinchRef.current;
    if (pinch && pointersRef.current.size >= 2) {
      const values = [...pointersRef.current.values()];
      const [first, second] = values;
      const distance = Math.max(
        Math.hypot(second.x - first.x, second.y - first.y),
        1,
      );
      const midX = (first.x + second.x) / 2;
      const midY = (first.y + second.y) / 2;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const anchor = pointFromClient(pinch.midX, pinch.midY);
      const zoomed = zoomAt(
        pinch.camera,
        distance / pinch.distance,
        anchor.x,
        anchor.y,
        limitsRef.current.minScale,
        limitsRef.current.maxScale,
      );
      // Follow the midpoint as well, so two fingers can pan while zooming.
      const center = screenPosition(zoomed.lon, zoomed.lat, zoomed);
      const shiftX = ((midX - pinch.midX) / rect.width) * MAP_WIDTH;
      const shiftY = ((midY - pinch.midY) / rect.height) * MAP_HEIGHT;
      const moved = unprojectPoint(
        center.x - shiftX,
        center.y - shiftY,
        zoomed,
      );
      setCamera({
        lon: moved.longitude,
        lat: moved.latitude,
        scale: zoomed.scale,
      });
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      setDragging(true);
      containerRef.current?.setPointerCapture(event.pointerId);
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const center = screenPosition(drag.camera.lon, drag.camera.lat, drag.camera);
    const moved = unprojectPoint(
      center.x - (dx / rect.width) * MAP_WIDTH,
      center.y - (dy / rect.height) * MAP_HEIGHT,
      drag.camera,
    );
    setCamera(
      clampCamera(
        { lon: moved.longitude, lat: moved.latitude, scale: drag.camera.scale },
        limitsRef.current.minScale,
        limitsRef.current.maxScale,
      ),
    );
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) dragRef.current = null;
    setDragging(false);
  };

  // Wheel zoom needs a non-passive listener, so React cannot help here.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      const focused = document.activeElement === element;
      if (!focused && !event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      stopAnimation();
      const point = pointFromClient(event.clientX, event.clientY);
      setCamera((current) =>
        zoomAt(
          current,
          event.deltaY < 0 ? 1.18 : 1 / 1.18,
          point.x,
          point.y,
          limitsRef.current.minScale,
          limitsRef.current.maxScale,
        ),
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [setCamera, stopAnimation]);

  const zoomBy = (factor: number) => {
    const { minScale: min, maxScale: max } = limitsRef.current;
    animateTo(
      zoomAt(cameraRef.current, factor, MAP_WIDTH / 2, MAP_HEIGHT / 2, min, max),
    );
  };

  const resetView = () => {
    setExpandedPlaces(null);
    animateTo(fit);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 90;
    const pan = (dx: number, dy: number) => {
      event.preventDefault();
      stopAnimation();
      const center = screenPosition(camera.lon, camera.lat, camera);
      const moved = unprojectPoint(center.x + dx, center.y + dy, camera);
      setCamera(
        clampCamera(
          { lon: moved.longitude, lat: moved.latitude, scale: camera.scale },
          minScale,
          maxScale,
        ),
      );
    };
    switch (event.key) {
      case "ArrowLeft":
        pan(-step, 0);
        break;
      case "ArrowRight":
        pan(step, 0);
        break;
      case "ArrowUp":
        pan(0, -step);
        break;
      case "ArrowDown":
        pan(0, step);
        break;
      case "+":
      case "=":
        event.preventDefault();
        zoomBy(ZOOM_STEP);
        break;
      case "-":
      case "_":
        event.preventDefault();
        zoomBy(1 / ZOOM_STEP);
        break;
      case "0":
      case "Home":
        event.preventDefault();
        resetView();
        break;
      case "Escape":
        setExpandedPlaces(null);
        break;
      default:
        break;
    }
  };

  const handleClusterClick = (cluster: ScreenCluster) => {
    stopAnimation();
    const { minScale: min, maxScale: max } = limitsRef.current;
    // The list names every place of the cluster, so a visitor never has to hunt
    // for a marker that sits underneath its neighbour.
    setExpandedPlaces(cluster.ids);
    if (cameraRef.current.scale >= max * 0.98) return;
    const points = cluster.ids.flatMap((id) => {
      const entry = placeById.get(id);
      const coordinate = entry ? coordinateOf(entry.place) : null;
      return coordinate ? [coordinate] : [];
    });
    if (points.length === 0) return;
    const target = cameraForCoordinates(points, 0.72, min, max);
    const scale = Math.max(
      cameraRef.current.scale * 1.45,
      Math.min(target.scale, cameraRef.current.scale * 2.4),
    );
    animateTo({ lon: target.lon, lat: target.lat, scale });
  };

  const expandedCluster = expandedPlaces
    ? {
        ids: expandedPlaces,
        id: expandedPlaces.join("+"),
      }
    : null;

  return (
    <div className="glass overflow-hidden rounded-lg">
      <div
        ref={containerRef}
        role="application"
        aria-label="نقشه تعاملی مکان‌های تاریخی. با کلیدهای جهت جابه‌جا شوید، با + و - بزرگ‌نمایی کنید و با 0 به نمای کامل برگردید."
        tabIndex={0}
        data-camera={`${camera.lon.toFixed(5)},${camera.lat.toFixed(5)},${camera.scale.toFixed(3)}`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={endPointer}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          setExpandedPlaces(null);
        }}
        className={cx(
          "relative w-full touch-none overflow-hidden bg-[color:var(--map-ocean)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          aria-hidden
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <g
            stroke="var(--map-coast)"
            strokeWidth={0.6}
            strokeDasharray="3 7"
            opacity={0.5}
          >
            {graticule.map((line) => (
              <line
                key={line.key}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
              />
            ))}
          </g>
          <g
            fill="var(--map-land)"
            stroke="var(--map-coast)"
            strokeWidth={0.75}
            strokeLinejoin="round"
            data-land
          >
            {landPaths.map((path, index) => (
              <path key={index} d={path} />
            ))}
          </g>
          <g
            fill="none"
            stroke="var(--map-border)"
            strokeWidth={BORDER_STROKE / camera.scale}
            strokeLinejoin="round"
            strokeLinecap="round"
            transform={borderTransform}
            data-borders
          >
            <BorderPaths paths={borderPaths} />
          </g>
        </svg>

        {labels.map((label) => (
          <span
            key={label.id}
            aria-hidden
            data-country-label
            className="pointer-events-none absolute z-0 -translate-x-1/2 -translate-y-1/2 font-medium whitespace-nowrap text-[color:var(--map-label)] text-2xs"
            style={{
              left: `${(label.x / MAP_WIDTH) * 100}%`,
              top: `${(label.y / MAP_HEIGHT) * 100}%`,
            }}
          >
            {label.name}
          </span>
        ))}

        {orderedClusters.map((cluster, index) => {
          const entries = cluster.ids
            .map((id) => placeById.get(id))
            .filter((entry): entry is MapPlaceData => Boolean(entry));
          if (entries.length === 0) return null;
          const labelBelow = index % 2 === 0;
          const left = `${(cluster.x / MAP_WIDTH) * 100}%`;
          const top = `${(cluster.y / MAP_HEIGHT) * 100}%`;

          if (entries.length === 1) {
            const entry = entries[0];
            const approximate = isApproximate(entry.place.geography!);
            const selected = entry.place.id === selectedPlaceId;
            return (
              <button
                key={cluster.id}
                type="button"
                data-marker
                onClick={() => onSelectPlace(entry.place.id)}
                onPointerDown={(event) => event.stopPropagation()}
                aria-pressed={selected}
                aria-label={`${entry.place.name}${approximate ? "، موقعیت تقریبی" : ""}، ${entry.matchingEvents} رویداد`}
                className="absolute z-10 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                style={{ left, top }}
              >
                <span
                  aria-hidden
                  data-dot
                  className={cx(
                    "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 transition",
                    approximate ? "border-dashed" : "border-solid",
                    selected
                      ? "size-7 border-gold bg-gold/40 ring-2 ring-gold/40"
                      : approximate
                        ? "size-5 border-gold bg-transparent"
                        : entry.matchingEvents === 0
                          ? "size-4 border-line-strong bg-page/70"
                          : "size-5 border-gold bg-gold",
                  )}
                >
                  {!approximate && entry.matchingEvents > 0 && (
                    <span className="size-1.5 rounded-full bg-page" />
                  )}
                </span>
                <span
                  className={cx(
                    "absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill border px-1.5 py-0.5 text-2xs",
                    labelBelow ? "top-full" : "bottom-full",
                    selected
                      ? "border-gold bg-page/90 text-ink"
                      : "border-line/70 bg-page/80 text-ink-2 backdrop-blur-xs",
                    entry.matchingEvents === 0 && "opacity-70",
                    !selected &&
                      (compact || !shownMarkerLabels.has(cluster.id)) &&
                      "hidden",
                  )}
                >
                  {entry.place.name}
                  <span className="numeric ms-1 text-subtle">
                    {entry.matchingEvents.toLocaleString("fa-IR")}
                  </span>
                </span>
              </button>
            );
          }

          const names = entries.map((entry) => entry.place.name);
          const selectedEntry = entries.find(
            (entry) => entry.place.id === selectedPlaceId,
          );
          const approximate = entries.every((entry) =>
            isApproximate(entry.place.geography!),
          );
          return (
            <button
              key={cluster.id}
              type="button"
              data-cluster
              data-cluster-id={cluster.id}
              onClick={() => handleClusterClick(cluster)}
              onPointerDown={(event) => event.stopPropagation()}
              aria-expanded={expandedPlaces?.join("+") === cluster.id}
              aria-label={`${names.join("، ")} — ${entries.length} مکان نزدیک هم. برای دیدن هر مکان بزنید.`}
              className="absolute z-20 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              style={{ left, top }}
            >
              <span
                aria-hidden
                className={cx(
                  "numeric absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-gold/90 text-2xs font-bold text-page shadow-sm transition",
                  approximate ? "border-dashed border-page" : "border-solid",
                  selectedEntry && "ring-2 ring-gold/50",
                )}
              >
                {entries.length.toLocaleString("fa-IR")}
              </span>
              <span
                className={cx(
                  "absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill border px-1.5 py-0.5 text-2xs",
                  labelBelow ? "top-full" : "bottom-full",
                  selectedEntry
                    ? "border-gold bg-page/90 text-ink"
                    : "border-line/70 bg-page/80 text-ink-2 backdrop-blur-xs",
                  !selectedEntry &&
                    (compact || !shownMarkerLabels.has(cluster.id)) &&
                    "hidden",
                )}
              >
                {selectedEntry
                  ? selectedEntry.place.name
                  : `${entries.length.toLocaleString("fa-IR")} مکان`}
              </span>
            </button>
          );
        })}

        <div
          data-map-control
          onPointerDown={(event) => event.stopPropagation()}
          className="absolute top-2 end-2 flex flex-row gap-1 sm:flex-col"
        >
          <button
            type="button"
            onClick={() => zoomBy(ZOOM_STEP)}
            aria-label="بزرگ‌نمایی نقشه"
            className="flex size-8 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink sm:size-9"
          >
            <Plus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1 / ZOOM_STEP)}
            aria-label="کوچک‌نمایی نقشه"
            className="flex size-8 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink sm:size-9"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="بازگشت به نمای کامل"
            className="flex size-8 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink sm:size-9"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </div>

        <p
          aria-hidden
          data-zoom-readout
          className="numeric absolute bottom-2 start-2 rounded-pill border border-line/60 bg-page/80 px-2 py-0.5 text-2xs text-subtle backdrop-blur-xs"
        >
          {`×${(camera.scale / fit.scale).toLocaleString("fa-IR", { maximumFractionDigits: 1 })}`}
        </p>
      </div>

      {expandedCluster && (
        <div
          data-map-panel
          role="region"
          aria-label="مکان‌های نزدیک هم"
          className="border-t border-line/60 px-3 py-3"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-2xs leading-relaxed text-subtle">
              این مکان‌ها روی نقشه به هم نزدیک‌اند و با هم یک نشانگر دارند. یکی
              را برگزینید:
            </p>
            <button
              type="button"
              onClick={() => setExpandedPlaces(null)}
              aria-label="بستن فهرست مکان‌های نزدیک"
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-subtle hover:text-ink"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {expandedCluster.ids.map((id) => {
              const entry = placeById.get(id);
              if (!entry) return null;
              const selected = entry.place.id === selectedPlaceId;
              return (
                <li key={id}>
                  <button
                    type="button"
                    data-cluster-place
                    aria-pressed={selected}
                    onClick={() => {
                      onSelectPlace(entry.place.id);
                      setExpandedPlaces(null);
                    }}
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs transition-colors",
                      selected
                        ? "border-gold bg-gold-wash text-ink"
                        : "border-line text-ink-2 hover:border-accent/60 hover:text-accent-strong",
                    )}
                  >
                    {entry.place.name}
                    <span className="numeric text-2xs text-subtle">
                      {entry.matchingEvents.toLocaleString("fa-IR")}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-3 py-2 text-2xs text-subtle">
        <span>
          خشکی‌ها، خطوط ساحلی و مرزهای کشورها از داده‌های Natural Earth؛
          مرزها و نام کشورها امروزی‌اند و تنها برای جهت‌یابی نمایش داده
          می‌شوند.
        </span>
        <span className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden
              className="size-2 rounded-full border-2 border-dashed border-gold"
            />
            موقعیت تقریبی
          </span>
          <span>بزرگ‌نمایی: دکمه‌ها، چرخ ماوس با Ctrl، یا دو انگشت</span>
        </span>
      </div>
    </div>
  );
}

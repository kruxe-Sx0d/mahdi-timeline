import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from "react";

import landData from "../../data/geography/region-land.json";
import { cx } from "../../lib/cx";
import type { Place } from "../../types/place";
import { isApproximate, placeCoordinate, projectUnit } from "../../utils/geo";

/**
 * Local SVG map. This module is loaded only from the map route: the Natural
 * Earth land polygons and all projection code stay out of the entry chunk.
 * Land masses and coastlines only — no political borders and no country labels.
 */

const WIDTH = 1000;
const HEIGHT = 680;

type Ring = number[][];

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

interface Camera {
  lon: number;
  lat: number;
  scale: number;
}

function fitCamera(places: MapPlaceData[]): Camera {
  const points = places
    .map((entry) => placeCoordinate(entry.place))
    .filter((point) => point !== undefined);
  if (points.length === 0) return { lon: 45, lat: 30, scale: 7000 };
  const units = points.map((point) =>
    projectUnit(point.longitude, point.latitude),
  );
  const minX = Math.min(...units.map((unit) => unit.x));
  const maxX = Math.max(...units.map((unit) => unit.x));
  const minY = Math.min(...units.map((unit) => unit.y));
  const maxY = Math.max(...units.map((unit) => unit.y));
  const spanX = Math.max(maxX - minX, 0.02);
  const spanY = Math.max(maxY - minY, 0.02);
  const scale = Math.min((WIDTH * 0.5) / spanX, (HEIGHT * 0.5) / spanY);
  return {
    lon:
      (Math.min(...points.map((p) => p.longitude)) +
        Math.max(...points.map((p) => p.longitude))) /
      2,
    lat:
      (Math.min(...points.map((p) => p.latitude)) +
        Math.max(...points.map((p) => p.latitude))) /
      2,
    scale,
  };
}

export default function HistoricalMap({
  places,
  selectedPlaceId,
  onSelectPlace,
}: Props) {
  const fit = useMemo(() => fitCamera(places), [places]);
  const [view, setView] = useState<{ camera: Camera; fit: Camera }>({
    camera: fit,
    fit,
  });
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Re-fit when the visible set changes; adjusting state in render avoids an effect.
  if (view.fit !== fit) setView({ camera: fit, fit });

  const camera = view.camera;
  const setCamera = useCallback(
    (next: Camera | ((current: Camera) => Camera)) => {
      setView((current) => ({
        ...current,
        camera: typeof next === "function" ? next(current.camera) : next,
      }));
    },
    [],
  );

  const dragRef = useRef({ x: 0, y: 0, camera });

  const toScreen = useCallback(
    (longitude: number, latitude: number) => {
      const unit = projectUnit(longitude, latitude);
      const center = projectUnit(camera.lon, camera.lat);
      return {
        x: WIDTH / 2 + (unit.x - center.x) * camera.scale,
        y: HEIGHT / 2 + (unit.y - center.y) * camera.scale,
      };
    },
    [camera],
  );

  // A light graticule gives scale and direction without drawing any border.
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
      const top = toScreen(longitude, 60);
      ;
      if (top.x < -50 || top.x > WIDTH + 50) continue;
      lines.push({
        key: `lon-${longitude}`,
        x1: top.x,
        y1: 0,
        x2: top.x,
        y2: HEIGHT,
      });
    }
    for (let latitude = 0; latitude <= 60; latitude += step) {
      const point = toScreen(45, latitude);
      if (point.y < -50 || point.y > HEIGHT + 50) continue;
      lines.push({
        key: `lat-${latitude}`,
        x1: 0,
        y1: point.y,
        x2: WIDTH,
        y2: point.y,
      });
    }
    return lines;
  }, [toScreen]);

  const landPaths = useMemo(
    () =>
      (landData.rings as Ring[]).map((ring) => {
        let path = "";
        ring.forEach(([longitude, latitude], index) => {
          const point = toScreen(longitude, latitude);
          path += `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
        });
        return `${path}Z`;
      }),
    [toScreen],
  );

  const zoomBy = (factor: number) => {
    setCamera((current) => ({
      ...current,
      scale: Math.max(
        fit.scale * 0.8,
        Math.min(current.scale * factor, fit.scale * 14),
      ),
    }));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-marker]")) return;
    dragRef.current = { x: event.clientX, y: event.clientY, camera };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const start = dragRef.current;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const center = projectUnit(start.camera.lon, start.camera.lat);
    const moved = projectUnitInverse(
      center.x - dx / start.camera.scale,
      center.y - dy / start.camera.scale,
    );
    setCamera({ ...start.camera, lon: moved.longitude, lat: moved.latitude });
  };

  const endDrag = () => setDragging(false);

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.target as Node)) return;
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? 1.2 : 1 / 1.2);
  };

  // Labels alternate above and below the dot so close neighbours stay readable.
  const ordered = [...places].sort(
    (a, b) =>
      (placeCoordinate(a.place)?.longitude ?? 0) -
      (placeCoordinate(b.place)?.longitude ?? 0),
  );

  const markers = ordered.map((entry, index) => {
    const coordinate = placeCoordinate(entry.place);
    if (!coordinate) return null;
    const point = toScreen(coordinate.longitude, coordinate.latitude);
    const approximate = isApproximate(entry.place.geography!);
    const selected = entry.place.id === selectedPlaceId;
    const labelBelow = index % 2 === 0;
    return (
      <button
        key={entry.place.id}
        type="button"
        data-marker
        onClick={() => onSelectPlace(entry.place.id)}
        aria-pressed={selected}
        aria-label={`${entry.place.name}${approximate ? "، موقعیت تقریبی" : ""}، ${entry.matchingEvents} رویداد`}
        className={cx(
          "absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-sm p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
          labelBelow ? "flex-col" : "flex-col-reverse",
        )}
        style={{
          left: `${(point.x / WIDTH) * 100}%`,
          top: `${(point.y / HEIGHT) * 100}%`,
        }}
      >
        <span
          aria-hidden
          className={cx(
            "relative flex items-center justify-center rounded-full border-2 transition",
            approximate ? "border-dashed" : "border-solid",
            selected
              ? "size-6 border-gold bg-gold/30"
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
            "whitespace-nowrap rounded-pill border px-1.5 py-0.5 text-2xs",
            selected
              ? "border-gold text-ink"
              : "border-line/70 bg-page/80 text-ink-2 backdrop-blur-xs",
            entry.matchingEvents === 0 && "opacity-70",
            // On narrow screens the seven labels would collide, so only the
            // chosen place keeps its name; the list below names the rest.
            !selected && "max-sm:hidden",
          )}
        >
          {entry.place.name}
          <span className="numeric ms-1 text-subtle">
            {entry.matchingEvents.toLocaleString("fa-IR")}
          </span>
        </span>
      </button>
    );
  });

  return (
    <div className="glass overflow-hidden rounded-lg">
      <div
        ref={containerRef}
        role="application"
        aria-label="نقشه تعاملی مکان‌های تاریخی. برای جابه‌جایی بکشید و با دکمه‌های بزرگ‌نمایی زوم کنید."
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={onWheel}
        className={cx(
          "relative w-full touch-none overflow-hidden bg-[color:var(--map-ocean)] select-none",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          aria-hidden
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <g stroke="var(--map-coast)" strokeWidth={0.5} opacity={0.45}>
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
          >
            {landPaths.map((path, index) => (
              <path key={index} d={path} />
            ))}
          </g>
        </svg>

        {markers}

        <div className="absolute top-2 end-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => zoomBy(1.5)}
            aria-label="بزرگ‌نمایی نقشه"
            className="flex size-9 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink"
          >
            <Plus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1 / 1.5)}
            aria-label="کوچک‌نمایی نقشه"
            className="flex size-9 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setCamera(fit)}
            aria-label="بازگشت به نمای کامل"
            className="flex size-9 items-center justify-center rounded-sm border border-line bg-page/85 text-ink-2 backdrop-blur-sm transition-colors hover:text-ink"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-3 py-2 text-2xs text-subtle">
        <span>
          خشکی‌ها و خطوط ساحلی از داده‌های Natural Earth؛ مرزهای سیاسی امروزی
          نمایش داده نمی‌شود و هیچ کشوری برچسب ندارد.
        </span>
        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden
            className="size-2 rounded-full border-2 border-dashed border-gold"
          />
          موقعیت تقریبی
        </span>
      </div>
    </div>
  );
}

function projectUnitInverse(
  x: number,
  y: number,
): { longitude: number; latitude: number } {
  const longitude = x * 360 - 180;
  const latitude =
    (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
  return { longitude, latitude };
}

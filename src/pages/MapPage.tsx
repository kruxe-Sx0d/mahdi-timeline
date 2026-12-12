import {
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Link, useSearchParams } from "react-router";

import { Container } from "../components/Container";
import EventLessonCardsLazy from "../components/EventLessonCards";
import {
  categories,
  chronologicallySortedEvents,
  eventById,
  people,
  periodById,
  places,
  sortedPeriods,
  termsForEvent,
} from "../data/index";
import { cx } from "../lib/cx";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import type { HistoricalEvent } from "../types/event";
import type { EventLessonRef } from "../types/event";
import type { Place } from "../types/place";
import {
  buildSearchIndex,
  filterEvents,
  matchesQuery,
  type EventFilters,
} from "../utils/searchUtils";
import {
  confidenceLabels,
  formatDate,
  reliabilityLabels,
} from "../utils/dateUtils";
import {
  formatCoordinates,
  isApproximate,
  isMappedPlace,
  placeCoordinate,
} from "../utils/geo";

/** The renderer is a separate chunk: no map code on any other route. */
const HistoricalMap = lazy(() => import("../components/map/HistoricalMap"));

const searchIndex = buildSearchIndex(chronologicallySortedEvents, {
  periodTitle: (id) => periodById.get(id)?.title ?? "",
  categoryTitle: (id) => categoryById(id)?.title ?? "",
  personText: (id) => {
    const person = people.find((entry) => entry.id === id);
    return person
      ? `${person.name} ${person.englishName} ${person.alternativeNames.join(" ")}`
      : "";
  },
  placeText: (id) => places.find((place) => place.id === id)?.name ?? "",
});

function categoryById(id: string) {
  return categories.find((category) => category.id === id);
}

class MapBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="glass rounded-lg p-6">
          <h2 className="text-base font-bold text-ink">نقشه بارگذاری نشد</h2>
          <p className="mt-2 text-sm leading-loose text-muted">
            نقشه در این دستگاه اجرا نشد. همه مکان‌ها و رویدادهای آن‌ها در فهرست
            پایین همین صفحه هست و می‌توانید از همان راه ادامه دهید.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function lessonRefsForEvents(events: HistoricalEvent[]): EventLessonRef[] {
  const seen = new Set<string>();
  const refs: EventLessonRef[] = [];
  for (const event of events) {
    for (const ref of event.relatedLessons ?? []) {
      const key = `${ref.course}/${ref.lessonId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      refs.push(ref);
    }
  }
  return refs;
}

function peopleForEvents(events: HistoricalEvent[]) {
  const ids = Array.from(
    new Set(events.flatMap((event) => event.relatedPeople)),
  );
  return ids
    .map((id) => people.find((person) => person.id === id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person));
}

const labelClass = "mb-1.5 block text-2xs font-medium text-subtle";
const selectClass =
  "h-11 w-full appearance-none glass rounded-sm ps-3 pe-8 text-start text-sm text-ink-2 transition-colors hover:border-line-strong";

export function MapPage() {
  useDocumentTitle("نقشه تاریخی مکان‌ها");
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = searchParams.get("q") ?? "";
  const period = searchParams.get("period") ?? "all";
  const category = searchParams.get("category") ?? "all";
  const placeFilter = searchParams.get("placeFilter") ?? "all";
  const selectedPlaceId = searchParams.get("place");
  const selectedEventId = searchParams.get("event");

  const filters: EventFilters = useMemo(
    () => ({
      query,
      period: periodById.has(period) ? period : "all",
      category: categories.some((entry) => entry.id === category)
        ? category
        : "all",
      course: "all",
      person: "all",
      place: places.some((entry) => entry.id === placeFilter)
        ? placeFilter
        : "all",
      reliability: "all",
      confidence: "all",
    }),
    [query, period, category, placeFilter],
  );

  const filteredEvents = useMemo(
    () => filterEvents(chronologicallySortedEvents, filters, searchIndex),
    [filters],
  );

  const eventsByPlace = useMemo(() => {
    const map = new Map<string, HistoricalEvent[]>();
    for (const place of places) {
      map.set(
        place.id,
        filteredEvents.filter((event) =>
          event.relatedLocations.includes(place.id),
        ),
      );
    }
    return map;
  }, [filteredEvents]);

  const mapPlaces = useMemo(
    () =>
      places.filter(isMappedPlace).map((place) => ({
        place,
        matchingEvents: eventsByPlace.get(place.id)?.length ?? 0,
        totalEvents: chronologicallySortedEvents.filter((event) =>
          event.relatedLocations.includes(place.id),
        ).length,
      })),
    [eventsByPlace],
  );

  const selectedPlace = selectedPlaceId
    ? places.find((place) => place.id === selectedPlaceId)
    : undefined;
  const selectedEvent = selectedEventId
    ? eventById.get(selectedEventId)
    : undefined;

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "" || value === "all")
          params.delete(key);
        else params.set(key, value);
      }
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const resetFilters = () =>
    setSearchParams(new URLSearchParams(), { replace: true });

  const activeFilters =
    (query.trim() !== "" ? 1 : 0) +
    (filters.period !== "all" ? 1 : 0) +
    (filters.category !== "all" ? 1 : 0) +
    (filters.place !== "all" ? 1 : 0);

  const searchResults = useMemo(() => {
    if (query.trim() === "") return null;
    const matchedPlaces = places.filter((place) =>
      matchesQuery(
        [
          place.name,
          place.englishName,
          place.historicalName ?? "",
          place.modernName ?? "",
          place.description,
        ].join(" "),
        query,
      ),
    );
    return { places: matchedPlaces, events: filteredEvents };
  }, [query, filteredEvents]);

  const eventsForSelectedPlace = selectedPlace
    ? (eventsByPlace.get(selectedPlace.id) ?? [])
    : [];

  return (
    <Container className="py-8 sm:py-12">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">
          جغرافیای تاریخی
        </p>
        <h1 className="mt-3 text-3xl leading-snug font-bold text-ink sm:text-4xl">
          رویدادها روی نقشه
        </h1>
        <p className="mt-4 text-base leading-loose text-muted">
          ببینید رویدادهای این گاه‌شمار در کدام شهرها و سرزمین‌ها رخ داده‌اند.
          هر مکان به رویدادهای خودش، افراد مرتبط و درس‌هایی که آن‌ها را توضیح
          می‌دهند پیوند دارد.
        </p>
        <p className="mt-2 text-sm leading-loose text-subtle">
          نقشه ابزار جهت‌یابی است، نه بازسازی مرزهای تاریخی. مرزها و نام
          کشورها امروزی‌اند و تنها برای شناختن خشکی‌ها و دریاها نمایش داده
          می‌شوند.
        </p>
      </header>

      <section
        aria-label="جست‌وجو و فیلترها"
        className="mt-6 glass rounded-lg p-4 sm:p-5"
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <label htmlFor="map-search" className={labelClass}>
              جست‌وجوی مکان یا رویداد
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
              />
              <input
                id="map-search"
                type="search"
                value={query}
                onChange={(event) => update({ q: event.target.value })}
                placeholder="مثلاً «سامرا» یا «غیبت صغری»"
                autoComplete="off"
                className="h-11 w-full glass rounded-sm ps-10 pe-9 text-sm text-ink placeholder:text-subtle"
              />
              {query !== "" && (
                <button
                  type="button"
                  onClick={() => update({ q: null })}
                  aria-label="پاک کردن جست‌وجو"
                  className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
          </div>

          <div className="sm:col-span-3 lg:hidden">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls="map-extra-filters"
              className="inline-flex items-center gap-2 rounded-sm border border-line px-3 py-2 text-xs text-accent-strong"
            >
              <SlidersHorizontal className="size-4" aria-hidden />
              {filtersOpen ? "بستن فیلترها" : "فیلترها"}
              {activeFilters > 1 && (
                <span className="numeric rounded-pill bg-accent-wash px-1.5">
                  {(activeFilters - 1).toLocaleString("fa-IR")}
                </span>
              )}
            </button>
          </div>

          <div id="map-extra-filters" className="contents">
            <div className={cx("lg:block", filtersOpen ? "block" : "hidden")}>
              <label htmlFor="map-period" className={labelClass}>
                دوره تاریخی
              </label>
              <div className="relative">
                <select
                  id="map-period"
                  className={selectClass}
                  value={filters.period}
                  onChange={(event) => update({ period: event.target.value })}
                >
                  <option value="all">همه دوره‌ها</option>
                  {sortedPeriods.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
                />
              </div>
            </div>

            <div className={cx("lg:block", filtersOpen ? "block" : "hidden")}>
              <label htmlFor="map-category" className={labelClass}>
                دسته‌بندی رویداد
              </label>
              <div className="relative">
                <select
                  id="map-category"
                  className={selectClass}
                  value={filters.category}
                  onChange={(event) => update({ category: event.target.value })}
                >
                  <option value="all">همه دسته‌ها</option>
                  {categories.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
                />
              </div>
            </div>

            <div className={cx("lg:block", filtersOpen ? "block" : "hidden")}>
              <label htmlFor="map-place-filter" className={labelClass}>
                مکان
              </label>
              <div className="relative">
                <select
                  id="map-place-filter"
                  className={selectClass}
                  value={filters.place}
                  onChange={(event) =>
                    update({ placeFilter: event.target.value })
                  }
                >
                  <option value="all">همه مکان‌ها</option>
                  {places.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-xs text-muted" aria-live="polite">
            <span className="numeric text-ink-2">
              {filteredEvents.length.toLocaleString("fa-IR")}
            </span>{" "}
            رویداد و{" "}
            <span className="numeric text-ink-2">
              {mapPlaces.length.toLocaleString("fa-IR")}
            </span>{" "}
            مکان روی نقشه
          </p>
          <button
            type="button"
            onClick={resetFilters}
            disabled={
              activeFilters === 0 && !selectedPlaceId && !selectedEventId
            }
            className={cx(
              "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs transition-colors",
              activeFilters === 0 && !selectedPlaceId && !selectedEventId
                ? "cursor-default text-subtle"
                : "text-accent-strong hover:bg-accent-wash",
            )}
          >
            پاک کردن فیلترها
            {activeFilters > 0 && (
              <span className="numeric rounded-pill bg-accent-wash px-1.5">
                ({activeFilters.toLocaleString("fa-IR")})
              </span>
            )}
          </button>
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <MapBoundary>
          <Suspense
            fallback={
              <div className="glass flex aspect-[10/7] items-center justify-center rounded-lg">
                <p className="text-sm text-muted">نقشه در حال بارگذاری است…</p>
              </div>
            }
          >
            <HistoricalMap
              places={mapPlaces}
              selectedPlaceId={selectedPlace?.id ?? null}
              onSelectPlace={(placeId) =>
                update({ place: placeId, event: null })
              }
            />
          </Suspense>
        </MapBoundary>

        <aside className="flex flex-col gap-4" aria-live="polite">
          {selectedEvent ? (
            <EventPanel
              event={selectedEvent}
              onClose={() => update({ event: null })}
              onSelectPlace={(placeId) =>
                update({ place: placeId, event: null })
              }
            />
          ) : selectedPlace ? (
            <PlacePanel
              place={selectedPlace}
              events={eventsForSelectedPlace}
              onClose={() => update({ place: null })}
              onSelectEvent={(eventId) => update({ event: eventId })}
            />
          ) : (
            <div className="glass rounded-lg p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <MapPin className="size-4 text-accent" aria-hidden />
                یک مکان را برگزینید
              </h2>
              <p className="mt-2 text-sm leading-loose text-muted">
                روی نشانگرهای نقشه بزنید تا رویدادها، افراد و درس‌های مرتبط با
                هر مکان را ببینید. برای دیدن همه مکان‌ها و رویدادها، از فهرست
                پایین صفحه استفاده کنید.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {mapPlaces.map(({ place }) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => update({ place: place.id, event: null })}
                      className="rounded-pill border border-line px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-accent/60 hover:text-accent-strong"
                    >
                      {place.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {searchResults && (
            <div className="glass rounded-lg p-4">
              <h2 className="text-sm font-bold text-ink">
                نتیجه جست‌وجوی «{query}»
              </h2>
              {searchResults.places.length === 0 &&
              searchResults.events.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  چیزی پیدا نشد.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2 text-xs">
                  {searchResults.places.map((place) => (
                    <li key={`p-${place.id}`}>
                      <button
                        type="button"
                        onClick={() => update({ place: place.id, event: null })}
                        className="text-start text-accent-strong hover:underline"
                      >
                        {place.name}
                        {place.modernName && (
                          <span className="ms-1 text-subtle">
                            — {place.modernName}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                  {searchResults.events.slice(0, 8).map((event) => (
                    <li key={`e-${event.id}`}>
                      <button
                        type="button"
                        onClick={() => update({ event: event.id, place: null })}
                        className="text-start text-ink-2 hover:text-accent-strong"
                      >
                        {event.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>

      <PlacesList
        places={places}
        eventsByPlace={eventsByPlace}
        onSelectPlace={(placeId) => update({ place: placeId, event: null })}
      />
    </Container>
  );
}

function PlacePanel({
  place,
  events,
  onClose,
  onSelectEvent,
}: {
  place: Place;
  events: HistoricalEvent[];
  onClose: () => void;
  onSelectEvent: (eventId: string) => void;
}) {
  const lessons = lessonRefsForEvents(events);
  const relatedPeople = peopleForEvents(events);
  const coordinate = placeCoordinate(place);

  return (
    <div className="glass rounded-lg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xs tracking-wide text-gold">مکان تاریخی</p>
          <h2 className="mt-1 text-lg leading-snug font-bold text-ink">
            {place.name}
          </h2>
          {place.historicalName && (
            <p className="mt-1 text-xs text-muted">
              نام تاریخی: {place.historicalName}
            </p>
          )}
          {place.modernName && (
            <p className="mt-0.5 text-xs text-subtle">
              امروز: {place.modernName}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن اطلاعات مکان"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-subtle hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      {place.geography && isApproximate(place.geography) && (
        <p className="mt-3 inline-flex rounded-pill border border-gold-line bg-gold-wash px-2 py-0.5 text-2xs text-gold-strong">
          موقعیت تقریبی
        </p>
      )}

      <p className="mt-3 text-sm leading-loose text-ink-2">
        {place.description}
      </p>
      <p className="mt-2 text-xs leading-loose text-muted">
        {place.historicalRelevance}
      </p>

      {place.geography?.note && (
        <p className="mt-3 border-s-2 border-line ps-3 text-2xs leading-relaxed text-subtle">
          {place.geography.note}
        </p>
      )}
      {coordinate && (
        <p className="numeric mt-2 font-latin text-2xs text-subtle" dir="ltr">
          {formatCoordinates(coordinate.latitude, coordinate.longitude)}
        </p>
      )}

      {events.length > 0 ? (
        <div className="mt-4 border-t border-line pt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            رویدادهای این مکان ({events.length.toLocaleString("fa-IR")})
          </h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {events.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvent(event.id)}
                  className="text-start text-xs leading-relaxed text-ink-2 hover:text-accent-strong"
                >
                  <span className="numeric me-1 text-subtle">
                    {formatDate(event.dates)}
                  </span>
                  {event.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
          با فیلترهای کنونی رویدادی برای این مکان نیست.
        </p>
      )}

      {relatedPeople.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            افراد مرتبط
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {relatedPeople.map((person) => person.name).join("، ")}
          </p>
        </div>
      )}

      {lessons.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            درس‌های مرتبط
          </h3>
          <Suspense fallback={null}>
            <EventLessonCardsLazy links={lessons} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

function EventPanel({
  event,
  onClose,
  onSelectPlace,
}: {
  event: HistoricalEvent;
  onClose: () => void;
  onSelectPlace: (placeId: string) => void;
}) {
  const eventPlaces = event.relatedLocations
    .map((id) => places.find((place) => place.id === id))
    .filter((place): place is NonNullable<typeof place> => Boolean(place));
  const relatedPeople = peopleForEvents([event]);
  const terms = termsForEvent(event.id);

  return (
    <div className="glass rounded-lg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xs tracking-wide text-gold">رویداد تاریخی</p>
          <h2 className="mt-1 text-lg leading-snug font-bold text-ink">
            {event.title}
          </h2>
          <p className="numeric mt-1 text-xs text-accent-strong">
            {formatDate(event.dates)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن اطلاعات رویداد"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-subtle hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <p className="mt-3 text-sm leading-loose text-ink-2">{event.summary}</p>

      <dl className="mt-3 flex flex-col gap-1 text-2xs text-subtle">
        <div className="flex justify-between gap-2">
          <dt>اعتبار تاریخ</dt>
          <dd className="text-muted">
            {reliabilityLabels[event.dateReliability]}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>اعتبار تاریخی</dt>
          <dd className="text-muted">{confidenceLabels[event.confidence]}</dd>
        </div>
      </dl>

      {event.dates.alternatives.length > 0 && (
        <p className="mt-2 text-2xs leading-relaxed text-subtle">
          تاریخ‌های جایگزین در منابع:{" "}
          {event.dates.alternatives
            .map((alternative) =>
              [alternative.hijri, alternative.gregorian]
                .filter(Boolean)
                .join(" / "),
            )
            .join("؛ ")}
        </p>
      )}

      {eventPlaces.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h3 className="text-xs font-medium text-accent-strong">مکان</h3>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {eventPlaces.map((place) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="rounded-pill border border-line px-2 py-0.5 text-2xs text-ink-2 hover:border-accent/60 hover:text-accent-strong"
                >
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {relatedPeople.length > 0 && (
        <div className="mt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            افراد مرتبط
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {relatedPeople.map((person) => person.name).join("، ")}
          </p>
        </div>
      )}

      {terms.length > 0 && (
        <div className="mt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            واژه‌های مرتبط
          </h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {terms.map((term) => (
              <Link
                key={term.id}
                to={`/glossary#term-${term.id}`}
                className="rounded-pill border border-line px-2 py-0.5 text-2xs text-muted hover:border-accent/60 hover:text-accent-strong"
              >
                {term.term}
              </Link>
            ))}
          </div>
        </div>
      )}

      {event.relatedLessons && event.relatedLessons.length > 0 && (
        <div className="mt-3">
          <h3 className="text-xs font-medium text-accent-strong">
            درس‌های مرتبط
          </h3>
          <Suspense fallback={null}>
            <EventLessonCardsLazy links={event.relatedLessons} />
          </Suspense>
        </div>
      )}

      <Link
        to={`/timeline/${event.id}`}
        className="mt-4 inline-flex items-center gap-1.5 rounded-sm bg-accent-wash px-3 py-2 text-xs font-medium text-accent-strong"
      >
        صفحه کامل این رویداد ←
      </Link>
    </div>
  );
}

function PlacesList({
  places: allPlaces,
  eventsByPlace,
  onSelectPlace,
}: {
  places: Place[];
  eventsByPlace: Map<string, HistoricalEvent[]>;
  onSelectPlace: (placeId: string) => void;
}) {
  const sorted = [...allPlaces].sort((a, b) =>
    a.name.localeCompare(b.name, "fa"),
  );

  return (
    <section
      aria-labelledby="places-list-heading"
      className="mt-12 border-t border-line pt-8"
    >
      <h2 id="places-list-heading" className="text-xl font-bold text-ink">
        فهرست مکان‌ها و رویدادهایشان
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-loose text-muted">
        این فهرست بدون نقشه هم کار می‌کند. برای دیدن اطلاعات مکان روی نقشه، دکمه
        «نمایش روی نقشه» را بزنید.
      </p>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {sorted.map((place) => {
          const linkedEvents = eventsByPlace.get(place.id) ?? [];
          return (
            <li
              key={place.id}
              id={`place-${place.id}`}
              className="glass scroll-mt-24 rounded-lg p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-ink">{place.name}</h3>
                <span className="text-2xs text-subtle">
                  {place.modernName ?? place.englishName}
                </span>
              </div>
              <p className="mt-2 text-xs leading-loose text-muted">
                {place.historicalRelevance}
              </p>
              {place.geography && isApproximate(place.geography) && (
                <p className="mt-2 inline-flex rounded-pill border border-gold-line bg-gold-wash px-2 py-0.5 text-2xs text-gold-strong">
                  موقعیت تقریبی
                </p>
              )}
              {linkedEvents.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-1 border-t border-line pt-3">
                  {linkedEvents.map((event) => (
                    <li key={event.id} className="text-xs leading-relaxed">
                      <Link
                        to={`/timeline/${event.id}`}
                        className="text-ink-2 hover:text-accent-strong"
                      >
                        <span className="numeric me-1 text-subtle">
                          {formatDate(event.dates)}
                        </span>
                        {event.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 border-t border-line pt-3 text-xs text-muted">
                  با فیلترهای کنونی رویدادی برای این مکان نیست.
                </p>
              )}
              {isMappedPlace(place) && (
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-sm border border-line px-2.5 py-1.5 text-2xs text-accent-strong transition-colors hover:border-accent/60"
                >
                  <MapPin className="size-3.5" aria-hidden />
                  نمایش روی نقشه
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

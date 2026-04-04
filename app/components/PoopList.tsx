import { useEffect, useRef, useState, useCallback } from 'react';
import type { PoopEntryWithUser } from '~/server/poop';
import { getPoopEntries } from '~/server/poop';
import { PoopItem } from './PoopItem';
import { formatGroupHeader, getDateKey } from '~/lib/utils';
import { useI18n } from '~/lib/i18n';

interface DateGroup {
  key: string;
  label: string;
  entries: PoopEntryWithUser[];
}

function groupByDate(
  entries: PoopEntryWithUser[],
  labels: { today: string; yesterday: string },
): DateGroup[] {
  const map = new Map<string, DateGroup>();
  for (const entry of entries) {
    const key = getDateKey(entry.occurredAt);
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: formatGroupHeader(entry.occurredAt, labels),
        entries: [],
      });
    }
    map.get(key)!.entries.push(entry);
  }
  return Array.from(map.values());
}

interface PoopListProps {
  dogId: string;
  /** Incremented by parent whenever a new entry is added, to trigger a refresh. */
  refreshKey: number;
}

export function PoopList({ dogId, refreshKey }: PoopListProps) {
  const [entries, setEntries] = useState<PoopEntryWithUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const cursorRef = useRef<number | undefined>(undefined);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const { t } = useI18n();

  const fetchPage = useCallback(
    async (reset = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      try {
        const cursor = reset ? undefined : cursorRef.current;
        const data = await getPoopEntries({ data: { dogId, cursor } });
        if (reset) {
          setEntries(data);
        } else {
          setEntries((prev) => [...prev, ...data]);
        }
        if (data.length > 0) {
          cursorRef.current = data[data.length - 1].id;
        }
        setHasMore(data.length === 50);
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [dogId],
  );

  // Initial load / reload when dogId or refreshKey changes
  useEffect(() => {
    cursorRef.current = undefined;
    setHasMore(true);
    void fetchPage(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dogId, refreshKey]);

  // Infinite scroll via IntersectionObserver on sentinel
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          void fetchPage(false);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchPage]);

  // Scroll-to-top button visibility
  useEffect(() => {
    function onScroll() {
      setShowScrollTop(window.scrollY > 300);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const groups = groupByDate(entries, { today: t('today'), yesterday: t('yesterday') });

  return (
    <section className="relative">
      <h2 className="text-lg font-semibold mb-3">{t('poopHistory')}</h2>

      {groups.length === 0 && !loading ? (
        <p className="text-gray-400 text-center py-8">{t('noPoopEvents')}</p>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <div key={group.key}>
              {/* Date header */}
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-700">{group.label}</h3>
              </div>
              <ul className="space-y-2">
                {group.entries.map((entry) => (
                  <PoopItem
                    key={entry.id}
                    entry={entry}
                    onDelete={(id) => setEntries((prev) => prev.filter((e) => e.id !== id))}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Sentinel for infinite scroll */}
      <div ref={sentinelRef} className="h-4" />

      {/* Loading indicator */}
      {loading && (
        <div className="flex justify-center py-4">
          <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* End of list */}
      {!hasMore && entries.length > 0 && (
        <p className="text-center text-xs text-gray-400 py-4">{t('noMoreEntries')}</p>
      )}

      {/* Scroll-to-top button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-50 bg-amber-500 hover:bg-amber-600 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg transition-colors"
        >
          ↑
        </button>
      )}
    </section>
  );
}

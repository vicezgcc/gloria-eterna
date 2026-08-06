import { useEffect, useMemo, useState, type CSSProperties } from "react";

interface WikiLogoProps {
  title: string;
  alt: string;
  className?: string;
  accent?: string;
}

type WikipediaPage = {
  missing?: string;
  title?: string;
  pageprops?: { wikibase_item?: string };
  original?: { source?: string };
  thumbnail?: { source?: string };
};

type WikipediaSummary = {
  title?: string;
  originalimage?: { source?: string };
  thumbnail?: { source?: string };
};

type LogoState = {
  key: string;
  sources: string[];
  index: number;
  failed: boolean;
};

const memoryCache = new Map<string, string[]>();
// Esta clave es estable para que una actualización del juego no borre escudos ya cargados.
const cacheVersion = "stable-logos-v3-liverpool";

const safeStorageGet = (key: string) => {
  try {
    const value = window.localStorage.getItem(key);
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string" && item.length > 0);
      }
      if (typeof parsed === "string" && parsed.length > 0) return [parsed];
    } catch {
      // Las versiones antiguas guardaban una URL sin convertirla a JSON.
      if (/^https?:\/\//i.test(value)) return [value];
    }
    return [];
  } catch {
    return [];
  }
};

const safeStorageSet = (key: string, sources: string[]) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(sources));
  } catch {
    // El juego continúa aunque el navegador bloquee el almacenamiento local.
  }
};

const safeStorageRemove = (key: string) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Sin acción: la memoria de la sesión sigue funcionando.
  }
};

const initialsFor = (text: string) => text
  .replace(/^(escudo de|logo de)\s+/i, "")
  .replace(/\b(fc|cf|ac|sc|club|de|da|do|the)\b/gi, " ")
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((word) => word[0]?.toLocaleUpperCase("es"))
  .join("") || "GE";

const unique = (items: Array<string | undefined | null>) => Array.from(new Set(items.filter((item): item is string => Boolean(item))));

const isAbortError = (error: unknown) => (error as { name?: string })?.name === "AbortError";

const fetchJson = async (url: string, signal: AbortSignal) => {
  const response = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`logo-request-${response.status}`);
  return response.json();
};

const pageQueryUrl = (title: string) =>
  `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageprops|pageimages&ppprop=wikibase_item&piprop=thumbnail|original&pithumbsize=512&titles=${encodeURIComponent(title)}`;

const searchQueryUrl = (title: string) =>
  `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=1&srnamespace=0&srsearch=${encodeURIComponent(`${title} football club`)}`;

const summaryUrl = (title: string) =>
  `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, "_"))}`;

const wikidataQueryUrl = (qid: string) =>
  `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&ids=${encodeURIComponent(qid)}&props=claims`;

const commonsFileUrl = (filename: string) =>
  `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(filename)}?width=512`;

const englishWikipediaFileUrl = (filename: string) =>
  `https://en.wikipedia.org/wiki/Special:Redirect/file/${encodeURIComponent(filename)}?width=512`;

// Tres correcciones explícitas solicitadas. Se colocan antes de cualquier imagen de artículo.
const manualLogoSources: Record<string, string[]> = {
  "Club Atlético Vélez Sarsfield": [commonsFileUrl("Escudo del Club Atlético Vélez Sarsfield.svg")],
  "Sport Club Corinthians Paulista": [englishWikipediaFileUrl("Sport Club Corinthians Paulista Logo.png")],
  "Club Deportivo Universidad César Vallejo": [commonsFileUrl("Universidad Cesar Vallejo.svg")],
  "Liverpool F.C.": [
    commonsFileUrl("Liverpool FC.svg"),
    englishWikipediaFileUrl("Liverpool FC.svg"),
    commonsFileUrl("Liverpool_FC.svg"),
  ],
};

const resolveWikipediaPage = async (title: string, signal: AbortSignal): Promise<WikipediaPage | null> => {
  const data = await fetchJson(pageQueryUrl(title), signal);
  const page = Object.values(data?.query?.pages ?? {})[0] as WikipediaPage | undefined;
  if (page && page.missing === undefined) return page;

  const searchData = await fetchJson(searchQueryUrl(title), signal);
  const resultTitle = searchData?.query?.search?.[0]?.title as string | undefined;
  if (!resultTitle) return null;

  const fallbackData = await fetchJson(pageQueryUrl(resultTitle), signal);
  const fallbackPage = Object.values(fallbackData?.query?.pages ?? {})[0] as WikipediaPage | undefined;
  return fallbackPage && fallbackPage.missing === undefined ? fallbackPage : null;
};

const resolveSummaryImage = async (title: string, signal: AbortSignal) => {
  try {
    const summary = await fetchJson(summaryUrl(title), signal) as WikipediaSummary;
    return summary.originalimage?.source ?? summary.thumbnail?.source;
  } catch (error) {
    if (isAbortError(error)) throw error;
    return undefined;
  }
};

const resolveLogoSources = async (title: string, signal: AbortSignal) => {
  const manual = manualLogoSources[title] ?? [];
  // REST Summary sigue disponible para escudos no libres que pageimages omite.
  const directSummaryImage = await resolveSummaryImage(title, signal);

  let page: WikipediaPage | null = null;
  try {
    page = await resolveWikipediaPage(title, signal);
  } catch (error) {
    if (isAbortError(error)) throw error;
  }

  if (!page) return unique([...manual, directSummaryImage]);

  const resolvedSummaryImage = page.title && page.title !== title
    ? await resolveSummaryImage(page.title, signal)
    : undefined;
  const pageImage = page.original?.source ?? page.thumbnail?.source;
  const qid = page.pageprops?.wikibase_item;
  let wikidataLogo: string | undefined;

  if (qid) {
    try {
      const entityData = await fetchJson(wikidataQueryUrl(qid), signal);
      const filename = entityData?.entities?.[qid]?.claims?.P154?.[0]?.mainsnak?.datavalue?.value as string | undefined;
      if (filename) wikidataLogo = commonsFileUrl(filename);
    } catch (error) {
      if (isAbortError(error)) throw error;
    }
  }

  // Prioridad: corrección manual, logo P154, y luego imágenes del artículo como respaldo.
  return unique([...manual, wikidataLogo, directSummaryImage, resolvedSummaryImage, pageImage]);
};

export function WikiLogo({ title, alt, className = "", accent = "#17234b" }: WikiLogoProps) {
  const cacheKey = `wiki-logo:${cacheVersion}:${title}`;
  // No se reutilizan cachés antiguas: podían contener imágenes equivocadas.
  const legacyCacheKeys: string[] = [];
  const initials = useMemo(() => initialsFor(alt), [alt]);
  const [state, setState] = useState<LogoState>({ key: "", sources: [], index: 0, failed: false });

  useEffect(() => {
    const controller = new AbortController();
    const legacy = legacyCacheKeys.flatMap((key) => safeStorageGet(key));
    const cached = memoryCache.get(cacheKey) ?? safeStorageGet(cacheKey);
    const restored = unique([...cached, ...legacy]);

    setState({ key: cacheKey, sources: restored, index: 0, failed: false });

    if (restored.length) {
      memoryCache.set(cacheKey, restored);
      safeStorageSet(cacheKey, restored);
      return () => controller.abort();
    }

    resolveLogoSources(title, controller.signal)
      .then((sources) => {
        if (controller.signal.aborted) return;
        if (!sources.length) {
          setState({ key: cacheKey, sources: [], index: 0, failed: true });
          return;
        }
        memoryCache.set(cacheKey, sources);
        safeStorageSet(cacheKey, sources);
        setState({ key: cacheKey, sources, index: 0, failed: false });
      })
      .catch((error) => {
        if (!isAbortError(error)) {
          setState({ key: cacheKey, sources: [], index: 0, failed: true });
        }
      });

    return () => controller.abort();
  }, [cacheKey, title]);

  const currentSources = state.key === cacheKey ? state.sources : [];
  const currentSrc = currentSources[state.index];
  const failed = state.key === cacheKey && state.failed;

  if (currentSrc && !failed) {
    return (
      <img
        className={`wiki-logo ${className}`}
        src={currentSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => {
          const ordered = [currentSrc, ...currentSources.filter((source) => source !== currentSrc)];
          memoryCache.set(cacheKey, ordered);
          safeStorageSet(cacheKey, ordered);
        }}
        onError={() => {
          if (state.index + 1 < currentSources.length) {
            setState((current) => ({ ...current, index: current.index + 1 }));
            return;
          }
          memoryCache.delete(cacheKey);
          safeStorageRemove(cacheKey);
          setState({ key: cacheKey, sources: [], index: 0, failed: true });
        }}
      />
    );
  }

  return (
    <span
      className={`wiki-logo-fallback ${className}`}
      style={{ "--logo-accent": accent } as CSSProperties}
      aria-label={alt}
      title={alt}
      data-logo-status={failed ? "fallback" : "loading"}
    >
      <span>{initials}</span>
    </span>
  );
}

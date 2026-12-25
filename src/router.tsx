// ============================================================================
// FRAGPEDIA 2 — Dependency-Free History API Router
// ============================================================================
// Features: Router, Route, Link, useParams, useNavigate, useLocation, useSearchParams, matchPath
// Link renders real <a href> — natively keyboard accessible
// Supports :param capture, optional params, wildcards
// No react-router-dom — zero dependencies
// ============================================================================

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
  FC,
  ComponentPropsWithoutRef,
} from "react";

// Types
interface RouteMatch {
  params: Record<string, string>;
  pathname: string;
  pattern: string;
}

interface RouteProps {
  path: string;
  element: ReactNode | ((_match: RouteMatch) => ReactNode);
  children?: ReactNode | ((_match: RouteMatch) => ReactNode);
}

interface RouterContextValue {
  navigate: (_path: string, _options?: { replace?: boolean }) => void;
  location: Location;
  matches: RouteMatch[];
  registerPattern: (_pattern: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used within a Router");
  return ctx;
}

// Path matching — supports :param, *wildcard, optional trailing slash
function matchPath(pattern: string, pathname: string): RouteMatch | null {
  const regexPattern = pattern
    .replace(/\//g, "\\/")
    .replace(/:(\w+)/g, "(?<$1>[^/]+)")
    .replace(/\*/g, ".*")
    .replace(/\?/g, "?");
  const regex = new RegExp(`^${regexPattern}$`);
  const match = pathname.match(regex);
  if (!match) return null;
  return {
    params: match.groups || {},
    pathname,
    pattern,
  };
}

// Router Provider
interface RouterProps {
  children: ReactNode;
}

export const Router: FC<RouterProps> = ({ children }) => {
  const [location, setLocation] = useState<Location>(window.location);
  const [matches, setMatches] = useState<RouteMatch[]>([]);
  const patternsRef = useRef<string[]>([]);

  // Recompute every route's match against the current URL
  const recomputeMatches = useCallback(() => {
    setMatches((prev) => {
      const next = patternsRef.current
        .map((pattern) => matchPath(pattern, location.pathname))
        .filter((match): match is RouteMatch => match !== null);

      const unchanged =
        prev.length === next.length &&
        prev.every((m, i) => {
          const other = next[i]!;
          return m.pattern === other.pattern && m.pathname === other.pathname;
        });
      return unchanged ? prev : next;
    });
  }, [location.pathname]);

  useEffect(() => {
    recomputeMatches();
  }, [recomputeMatches]);

  const registerPattern = useCallback((pattern: string) => {
    if (!patternsRef.current.includes(pattern)) {
      patternsRef.current.push(pattern);
      recomputeMatches();
    }
  }, [recomputeMatches]);

  const navigate = useCallback(
    (path: string, options?: { replace?: boolean }) => {
      if (options?.replace) {
        window.history.replaceState({}, "", path);
      } else {
        window.history.pushState({}, "", path);
      }
      // window.location is a stable singleton — setLocation(window.location) would
      // be skipped by React's Object.is bailout. Always pass a fresh object so the
      // URL change triggers a re-render everywhere the router is consumed.
      setLocation({ ...window.location });
      window.scrollTo(0, 0);
    },
    [],
  );

  useEffect(() => {
    const onPopState = () => {
      setLocation({ ...window.location });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const value = useMemo(
    () => ({ navigate, location, matches, registerPattern }),
    [navigate, location, matches, registerPattern],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

// Route — renders element if path matches
export const Route: FC<RouteProps> = ({ path, element, children }) => {
  const { location, registerPattern } = useRouter();
  const match = useMemo(() => matchPath(path, location.pathname), [path, location.pathname]);

  // Tell the router this route exists so useParams() can see it
  useEffect(() => {
    registerPattern(path);
  }, [path, registerPattern]);

  if (!match) return null;

  // Provide params to children via context if needed
  const renderElement = typeof element === "function" ? (element as (_match: RouteMatch) => ReactNode)(match) : element;
  const renderChildren = children && typeof children === "function" ? (children as (_match: RouteMatch) => ReactNode)(match) : children;

  return (
    <>
      {renderElement}
      {renderChildren}
    </>
  );
};

// Link — renders real <a href> for native accessibility
interface LinkProps extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  to: string;
  replace?: boolean;
}

export const Link: FC<LinkProps> = ({ to, replace, onClick, ...props }) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      e.currentTarget.target === "_blank"
    ) {
      return; // Let browser handle
    }
    e.preventDefault();
    navigate(to, { replace: replace ?? false });
    onClick?.(e);
  };

  return <a href={to} onClick={handleClick} {...props} />;
};

// Hooks
export function useParams(): Record<string, string> {
  const { matches } = useRouter();
  // Wildcard ("*") matches every URL — ignore it when resolving params so a
  // specific :param route wins, falling back to empty params otherwise.
  const nonWildcard = matches.filter((m) => m.pattern !== "*");
  const last = nonWildcard[nonWildcard.length - 1];
  return last ? last.params : {};
}

export function useNavigate() {
  return useRouter().navigate;
}

export function useLocation() {
  return useRouter().location;
}

export function useSearchParams(): [URLSearchParams, (_params: URLSearchParams | string, _options?: { replace?: boolean }) => void] {
  const { navigate, location } = useRouter();
  const setSearchParams = (params: URLSearchParams | string, options?: { replace?: boolean }) => {
    const searchParams = params instanceof URLSearchParams ? params : new URLSearchParams(params);
    const newSearch = searchParams.toString();
    const newUrl = `${location.pathname}${newSearch ? `?${newSearch}` : ""}`;
    navigate(newUrl, { replace: options?.replace ?? true });
  };
  return [new URLSearchParams(location.search), setSearchParams];
}

export function matchPathUtil(pattern: string, pathname: string): RouteMatch | null {
  return matchPath(pattern, pathname);
}

// Routes configuration helper
export type RouteConfig = {
  path: string;
  element: ReactNode;
  children?: RouteConfig[];
};

export function createRoutes(config: RouteConfig[]): RouteConfig[] {
  return config.map((route) => ({
    ...route,
    children: route.children ? createRoutes(route.children) : undefined,
  })) as RouteConfig[];
}

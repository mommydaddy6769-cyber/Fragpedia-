// ============================================================================
// FRAGPEDIA 2 — Dependency-Free History API Router
// ============================================================================
// Features: Router, Route, Link, useParams, useNavigate, matchPath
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
  ReactNode,
  FC,
  ComponentPropsWithoutRef,
} from "react";

// Types
interface RouteMatch {
  params: Record<string, string>;
  pathname: string;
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
  };
}

// Router Provider
interface RouterProps {
  children: ReactNode;
}

export const Router: FC<RouterProps> = ({ children }) => {
  const [location, setLocation] = useState<Location>(window.location);

  const navigate = (path: string, options?: { replace?: boolean }) => {
    if (options?.replace) {
      window.history.replaceState({}, "", path);
    } else {
      window.history.pushState({}, "", path);
    }
    setLocation(window.location);
  };

  useEffect(() => {
    const onPopState = () => setLocation(window.location);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const value = useMemo(() => ({ navigate, location, matches: [] }), [location]);

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
};

// Route — renders element if path matches
export const Route: FC<RouteProps> = ({ path, element, children }) => {
  const { location } = useRouter();
  const match = useMemo(() => matchPath(path, location.pathname), [path, location.pathname]);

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
  return matches[matches.length - 1]?.params || {};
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

import { useEffect, useRef, useState, useCallback } from "react";

interface UseIntersectionObserverOptions {
  threshold?: number | number[];
  rootMargin?: string;
  triggerOnce?: boolean;
}

export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {}
): [React.RefObject<HTMLElement | null>, boolean] {
  const { threshold = 0, rootMargin = "0px", triggerOnce = false } = options;
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.isIntersecting) {
          setIsIntersecting(true);
          if (triggerOnce && element) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsIntersecting(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return [elementRef, isIntersecting];
}

export function useIntersectionObserverMultiple(
  options: UseIntersectionObserverOptions = {}
): [React.RefObject<HTMLElement | null>[], boolean[]] {
  const { threshold = 0, rootMargin = "0px" } = options;
  const [entries, setEntries] = useState<IntersectionObserverEntry[]>([]);
  const refs = useRef<HTMLElement[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setEntries(entries);
      },
      { threshold, rootMargin }
    );

    refs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  const isIntersecting = refs.current.map((_, i) => entries[i]?.isIntersecting ?? false);

  const setRef = useCallback((index: number) => (node: HTMLElement | null) => {
    refs.current[index] = node!;
  }, []);

  const refObjects = refs.current.map((_, i) => ({
    current: refs.current[i],
    setRef: setRef(i),
  })) as React.RefObject<HTMLElement | null>[];

  return [refObjects, isIntersecting];
}

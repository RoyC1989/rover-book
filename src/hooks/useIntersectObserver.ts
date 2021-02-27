import { useEffect, useRef, useState } from "react";

interface observableProps {
  root: Element | null,
  rootMargin: string,
  threshold: number | number[]
}

export default function useIntersectObserver(props: observableProps) {
  const {root, rootMargin, threshold} = props;

  const [entry, updateEntry] = useState<IntersectionObserverEntry>();
  const [node, setNode] = useState<Element>();

  const observer = useRef(
    new window.IntersectionObserver(([entry]) => updateEntry(entry), {
      root,
      rootMargin,
      threshold
    })
  );

  useEffect(
    () => {
      const { current: currentObserver } = observer;
      currentObserver.disconnect();

      if (node !== undefined) {
         currentObserver.observe(node);
      }

      return () => currentObserver.disconnect();
    },
    [node]
  );

  return [setNode, entry];
};

import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }

    // A lazy page or an article body may arrive after the router changes URL.
    const findTarget = () => document.getElementById(hash.slice(1));
    const jump = (el) => el.scrollIntoView({ behavior: 'instant', block: 'start' });
    const target = findTarget();
    if (target) {
      jump(target);
      return;
    }
    const observer = new MutationObserver(() => {
      const el = findTarget();
      if (el) {
        observer.disconnect();
        jump(el);
      }
    });
    observer.observe(document.getElementById('root'), { childList: true, subtree: true });
    const timer = setTimeout(() => observer.disconnect(), 5000);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname, hash]);
  return null;
}

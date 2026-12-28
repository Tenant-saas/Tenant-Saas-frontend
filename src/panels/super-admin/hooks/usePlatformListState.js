import { useEffect, useMemo, useState } from 'react';

export default function usePlatformListState({ limit = 20 } = {}) {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [cursor, setCursor] = useState('');
  const [cursorStack, setCursorStack] = useState([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim());
      setCursor('');
      setCursorStack([]);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const params = useMemo(
    () => ({
      limit,
      ...(search ? { search } : {}),
      ...(status && status !== 'All' ? { status } : {}),
      ...(cursor ? { cursor } : {}),
    }),
    [cursor, limit, search, status],
  );

  function changeStatus(next) {
    setStatus(next || 'All');
    setCursor('');
    setCursorStack([]);
  }

  function goNext(nextCursor) {
    if (!nextCursor) return;
    setCursorStack((current) => [...current, cursor]);
    setCursor(nextCursor);
  }

  function goPrevious() {
    setCursorStack((current) => {
      const next = [...current];
      const previous = next.pop() ?? '';
      setCursor(previous);
      return next;
    });
  }

  return {
    query,
    setQuery,
    status,
    changeStatus,
    params,
    cursorStack,
    goNext,
    goPrevious,
  };
}

import React, { useEffect, useState } from 'react';

const API_URL = 'https://events.vercount.one/api/v2/log';
const CACHE_KEY = 'star-card-visit-count';
const UV_COOKIE = `vercount_uv_${window.location.host.replace(/[^a-zA-Z0-9_-]/g, '_')}`;

type VisitCounts = { sitePv: number; siteUv: number };

const parseCounts = (raw: unknown): VisitCounts | null => {
  const data = (raw as { data?: { site_pv?: unknown; site_uv?: unknown } })?.data;
  if (!data) return null;
  return { sitePv: Number(data.site_pv ?? 0), siteUv: Number(data.site_uv ?? 0) };
};

const readCache = (): VisitCounts | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? parseCounts(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

const requestCounts = async (): Promise<VisitCounts | null> => {
  const isNewUv = !document.cookie.split('; ').includes(`${UV_COOKIE}=1`);
  if (isNewUv) {
    document.cookie = `${UV_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: window.location.href, isNewUv }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const counts = parseCounts(await res.json());
    if (counts) localStorage.setItem(CACHE_KEY, JSON.stringify(counts));
    return counts;
  } catch {
    return readCache();
  } finally {
    clearTimeout(timer);
  }
};

// 同一次页面加载内只上报一次，避免组件重新挂载导致 PV 重复累加
let pending: Promise<VisitCounts | null> | null = null;
const loadCounts = () => {
  if (!pending) pending = requestCounts();
  return pending;
};

export const VisitCounter: React.FC = () => {
  const [counts, setCounts] = useState<VisitCounts | null>(readCache);

  useEffect(() => {
    let active = true;
    loadCounts().then((next) => {
      if (active && next) setCounts(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <span className="visit-counter" title="站点访问数据由 Vercount 提供">
      本站总访问量 {counts ? counts.sitePv.toLocaleString() : '—'} 次 · 总访客数{' '}
      {counts ? counts.siteUv.toLocaleString() : '—'} 人
    </span>
  );
};

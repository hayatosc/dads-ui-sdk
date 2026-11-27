'use client';

import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Progress, ProgressLabel, ProgressValue } from '@ui-sdk/react/progress';
import './dads-theme.css';

const styles = {
  root: [
    'dads-progress-indicator',
    'flex gap-y-4 gap-x-2 justify-center items-center text-dads-gray-900',
    'font-normal text-base leading-[1.7] font-dads tracking-[0.02em]',
    'data-[type=stacked]:flex-col',
    'data-[type=stacked-underlay]:flex-col data-[type=stacked-underlay]:mr-auto',
    'data-[type=stacked-underlay]:ml-auto data-[type=stacked-underlay]:box-border',
    'data-[type=stacked-underlay]:w-fit data-[type=stacked-underlay]:max-w-full',
    'data-[type=stacked-underlay]:rounded-[calc(var(--dads-radius-md)_*_2)] data-[type=stacked-underlay]:border',
    'data-[type=stacked-underlay]:border-solid',
    'data-[type=stacked-underlay]:border-dads-gray-500',
    'data-[type=stacked-underlay]:bg-dads-white',
    String.raw`[&[data-type=stacked-underlay]:has(_.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static_)]:min-w-32`,
    String.raw`[&[data-type=stacked-underlay]:has(_.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static_)]:min-h-32`,
    String.raw`[&[data-type=stacked-underlay]:has(_.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static_)]:p-4`,
    String.raw`[&[data-type=stacked-underlay]:has(_.dads-progress-indicator\_\_linear_)]:p-6`,
  ].join(' '),
  track: 'dads-progress-indicator__track stroke-current text-dads-key-100 forced-colors:text-[Canvas]',
  bar: [
    'dads-progress-indicator__bar',
    'text-dads-key-1200 [stroke-dashoffset:calc(100_-_clamp(0,var(--value,35),100))]',
    String.raw`[.dads-progress-indicator\_\_spinner_&]:[stroke-dasharray:100]`,
    String.raw`[.dads-progress-indicator\_\_spinner_&]:[transform:rotate(-90deg)]`,
    String.raw`[.dads-progress-indicator\_\_spinner_&]:origin-[center]`,
    String.raw`[.dads-progress-indicator\_\_spinner[data-indeterminate]_&]:animate-[dads-spinner-bar-rotate_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite,dads-spinner-bar-dash_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite]`,
    String.raw`[.dads-progress-indicator\_\_linear_&]:[stroke-dasharray:100]`,
    String.raw`[.dads-progress-indicator\_\_linear[data-indeterminate]_&]:[stroke-dasharray:35_65]`,
    String.raw`[.dads-progress-indicator\_\_linear[data-indeterminate]_&]:animate-[dads-linear-rotate_4s_linear_infinite]`,
    'forced-colors:text-[CanvasText]',
  ].join(' '),
  border: 'dads-progress-indicator__border text-dads-key-1200 forced-colors:text-[CanvasText]',
  spinner: [
    'dads-progress-indicator__spinner',
    '[&_g]:origin-[center]',
    '[&[data-indeterminate]_g]:animate-[dads-spinner-rotate_13s_linear_infinite]',
    '[&[data-indeterminate]_g>g]:animate-[dads-spinner-group-rotate_2.5s_linear_infinite]',
    'motion-reduce:animate-none!',
    'motion-reduce:[&_*]:animate-none!',
  ].join(' '),
  linear: 'dads-progress-indicator__linear max-w-full motion-reduce:animate-none! motion-reduce:[&_*]:animate-none!',
  static: 'dads-progress-indicator__static text-dads-key-1200 forced-colors:text-[CanvasText]',
  percentage: [
    'dads-progress-indicator__percentage',
    '[&_span]:inline-block [&_span]:min-w-[2ch] [&_span]:text-right [&_span]:tracking-normal [&_span]:tabular-nums',
  ].join(' '),
  announcement: [
    'dads-progress-indicator__announcement',
    'absolute size-px p-0 -m-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap border-0',
  ].join(' '),
};

type IndicatorKind = 'spinner' | 'linear' | 'static';
type ProgressMessages = { start: string; end: string; ongoing: (value: number | null) => string };
// The SDK defaults to whole percentages; only the visible DADS label should round.
const formatPercent = (value: number) => `${value}%`;
const defaultMessages: ProgressMessages = {
  start: '読み込みを開始しました。', end: '読み込みが完了しました。',
  ongoing: value => value === null ? '読み込み中です。' : `${value}% 読み込みました。`,
};

export type ProgressIndicatorProps = {
  label: string;
  id?: string;
  layout?: 'stacked' | 'inlined' | 'stacked-underlay';
  size?: 'sm' | 'lg';
  active?: boolean;
  intent?: 'explicit' | 'passive';
  messages?: ProgressMessages;
  className?: string;
} & ({ kind?: 'spinner' | 'linear'; value?: number | null } | { kind: 'static'; value?: never });

function ProgressGraphic({ kind, small, indeterminate }: { kind: IndicatorKind; small: boolean; indeterminate: boolean }) {
  const size = small ? 24 : 48;
  if (kind === 'static') return <svg aria-hidden="true" className={styles.static} width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path fill="currentColor" d="M17 15c0 2.5 2.2 7 7 7s7-5 7-7H17ZM15 42h18c0-2-1-4.5-1-4.5L24 34l-8 3.5S15 40 15 42Z" />
    <path stroke="currentColor" strokeWidth="2" d="M24 24C34.5 24 35.5 6 35.5 4.8V4M24 24C13.5 24 12.5 6 12.5 4.8V4M24 24c7 0 11.5 11.8 11.5 18.3V44M24 24c-7 0-11.5 11.8-11.5 18.3V44M9 4h30M9 44h30" />
    <circle cx="24" cy="28" r="1" fill="currentColor" /><circle cx="24" cy="31" r="1" fill="currentColor" />
  </svg>;
  const graphicProps = { 'aria-hidden': true, 'data-indeterminate': indeterminate || undefined, stroke: 'currentColor', fill: 'none' };
  if (kind === 'linear') {
    const width = small ? 80 : 240;
    return <svg {...graphicProps} className={styles.linear} width={width} height="4" viewBox={`0 0 ${width} 4`}>
      <line className={styles.track} x1="0" y1="2" x2={width} y2="2" strokeWidth="4" />
      <line className={styles.bar} x1="0" y1="2" x2={width} y2="2" strokeWidth="4" pathLength="100" />
      <line className={styles.border} x1="0" y1="3.5" x2={width} y2="3.5" strokeWidth="1" />
    </svg>;
  }
  const circle = { cx: size / 2, cy: size / 2, r: small ? 8 : 22, strokeWidth: small ? 3 : 4 };
  return <svg {...graphicProps} className={styles.spinner} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
    <circle {...circle} className={styles.track} /><g><g><circle {...circle} className={styles.bar} pathLength="100" /></g></g>
    <circle {...circle} className={styles.border} r={small ? 9.5 : 23.5} strokeWidth="1" />
  </svg>;
}

/** Keep mounted and toggle active so the live region survives the end of the operation. */
export function ProgressIndicator({ label, id, layout = 'stacked', size = layout === 'inlined' ? 'sm' : 'lg', kind = 'spinner', value, intent = 'passive', active = true, messages = defaultMessages, className = '' }: ProgressIndicatorProps) {
  const percent = typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : null;
  const latest = useRef({ percent, messages });
  const wasActive = useRef(false);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => { latest.current = { percent, messages }; }, [percent, messages]);
  useEffect(() => {
    if (intent !== 'explicit') { wasActive.current = false; return; }
    if (!active && !wasActive.current) return;
    wasActive.current = active;
    let show: ReturnType<typeof setTimeout>;
    let clear: ReturnType<typeof setTimeout>;
    function announce(message: () => string) {
      show = setTimeout(() => {
        setAnnouncement(message());
        clear = setTimeout(() => setAnnouncement(''), 1000);
      }, 100);
    }
    announce(() => active ? latest.current.messages.start : latest.current.messages.end);
    const interval = active ? setInterval(() => announce(() => latest.current.messages.ongoing(latest.current.percent)), 5000) : undefined;
    return () => { clearTimeout(show); clearTimeout(clear); clearInterval(interval); };
  }, [active, intent]);
  const style: CSSProperties & { '--value'?: number } = percent === null ? {} : { '--value': percent };
  return <>{active && <Progress {...(id ? { id } : {})} value={percent} format={formatPercent} style={style} data-type={layout} className={cn(styles.root, className)}>
    <ProgressGraphic kind={kind} small={size === 'sm'} indeterminate={percent === null} />
    <span><ProgressLabel>{label}</ProgressLabel>{percent !== null && <> <ProgressValue className={styles.percentage}>(<span>{Math.round(percent)}</span>%)</ProgressValue></>}</span>
  </Progress>}
    {intent === 'explicit' && <span role="status" aria-atomic="true" className={styles.announcement}>{announcement}</span>}
  </>;
}

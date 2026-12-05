'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Progress, ProgressLabel, ProgressValue } from '@ui-sdk/react/progress';
import {
  formatPercent,
  normalizeProgress,
  progressAnnouncementTiming,
  progressMessages,
  roundVisiblePercent,
  type ProgressMessages,
} from '@dads-ui/core/progress-indicator.model';
import { styles } from '@dads-ui/styles/progress-indicator';
import '@dads-ui/styles/theme.css';

type IndicatorKind = 'spinner' | 'linear' | 'static';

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

function ProgressGraphic({
  kind,
  small,
  indeterminate,
}: {
  kind: IndicatorKind;
  small: boolean;
  indeterminate: boolean;
}) {
  const size = small ? 24 : 48;
  if (kind === 'static')
    return (
      <svg
        aria-hidden="true"
        className={styles.static}
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
      >
        <path
          fill="currentColor"
          d="M17 15c0 2.5 2.2 7 7 7s7-5 7-7H17ZM15 42h18c0-2-1-4.5-1-4.5L24 34l-8 3.5S15 40 15 42Z"
        />
        <path
          stroke="currentColor"
          strokeWidth="2"
          d="M24 24C34.5 24 35.5 6 35.5 4.8V4M24 24C13.5 24 12.5 6 12.5 4.8V4M24 24c7 0 11.5 11.8 11.5 18.3V44M24 24c-7 0-11.5 11.8-11.5 18.3V44M9 4h30M9 44h30"
        />
        <circle cx="24" cy="28" r="1" fill="currentColor" />
        <circle cx="24" cy="31" r="1" fill="currentColor" />
      </svg>
    );
  const graphicProps = {
    'aria-hidden': true,
    'data-indeterminate': indeterminate || undefined,
    stroke: 'currentColor',
    fill: 'none',
  };
  if (kind === 'linear') {
    const width = small ? 80 : 240;
    return (
      <svg
        {...graphicProps}
        className={styles.linear}
        width={width}
        height="4"
        viewBox={`0 0 ${width} 4`}
      >
        <line className={styles.track} x1="0" y1="2" x2={width} y2="2" strokeWidth="4" />
        <line
          className={cn(styles.linearBar, indeterminate && styles.linearBarIndeterminate)}
          x1="0"
          y1="2"
          x2={width}
          y2="2"
          strokeWidth="4"
          pathLength="100"
        />
        <line className={styles.border} x1="0" y1="3.5" x2={width} y2="3.5" strokeWidth="1" />
      </svg>
    );
  }
  const circle = { cx: size / 2, cy: size / 2, r: small ? 8 : 22, strokeWidth: small ? 3 : 4 };
  return (
    <svg
      {...graphicProps}
      className={styles.spinner}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle {...circle} className={styles.track} />
      <g>
        <g>
          <circle
            {...circle}
            className={cn(styles.spinnerBar, indeterminate && styles.spinnerBarIndeterminate)}
            pathLength="100"
          />
        </g>
      </g>
      <circle {...circle} className={styles.border} r={small ? 9.5 : 23.5} strokeWidth="1" />
    </svg>
  );
}

/** Keep mounted and toggle active so the live region survives the end of the operation. */
export function ProgressIndicator({
  label,
  id,
  layout = 'stacked',
  size = layout === 'inlined' ? 'sm' : 'lg',
  kind = 'spinner',
  value,
  intent = 'passive',
  active = true,
  messages = progressMessages,
  className = '',
}: ProgressIndicatorProps) {
  const percent = normalizeProgress(value);
  const latest = useRef({ percent, messages });
  const wasActive = useRef(false);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    latest.current = { percent, messages };
  }, [percent, messages]);
  useEffect(() => {
    if (intent !== 'explicit') {
      wasActive.current = false;
      return;
    }
    if (!active && !wasActive.current) return;
    wasActive.current = active;
    let show: ReturnType<typeof setTimeout>;
    let clear: ReturnType<typeof setTimeout>;
    function announce(message: () => string) {
      show = setTimeout(() => {
        setAnnouncement(message());
        clear = setTimeout(() => setAnnouncement(''), progressAnnouncementTiming.clear);
      }, progressAnnouncementTiming.show);
    }
    announce(() => (active ? latest.current.messages.start : latest.current.messages.end));
    const interval = active
      ? setInterval(
          () => announce(() => latest.current.messages.ongoing(latest.current.percent)),
          progressAnnouncementTiming.ongoing,
        )
      : undefined;
    return () => {
      clearTimeout(show);
      clearTimeout(clear);
      clearInterval(interval);
    };
  }, [active, intent]);
  const style: CSSProperties & { '--value'?: number } =
    percent === null ? {} : { '--value': percent };
  return (
    <>
      {active && (
        <Progress
          {...(id ? { id } : {})}
          value={percent}
          format={formatPercent}
          style={style}
          data-type={layout}
          className={cn(
            styles.root,
            kind === 'linear' ? styles.linearUnderlay : styles.radialUnderlay,
            className,
          )}
        >
          <ProgressGraphic kind={kind} small={size === 'sm'} indeterminate={percent === null} />
          <span>
            <ProgressLabel>{label}</ProgressLabel>
            {percent !== null && (
              <>
                {' '}
                <ProgressValue className={styles.percentage}>
                  (<span>{roundVisiblePercent(percent)}</span>%)
                </ProgressValue>
              </>
            )}
          </span>
        </Progress>
      )}
      {intent === 'explicit' && (
        <span role="status" aria-atomic="true" className={styles.announcement}>
          {announcement}
        </span>
      )}
    </>
  );
}

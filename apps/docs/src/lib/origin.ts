interface OriginLike {
  readonly opaque: boolean;
  isSameOrigin(other: OriginLike): boolean;
}

interface OriginConstructorLike {
  from(value: unknown): OriginLike;
}

function getOriginApi(): OriginConstructorLike | null {
  if (!('Origin' in globalThis)) return null;
  const candidate = Reflect.get(globalThis, 'Origin');
  if (
    (typeof candidate === 'function' || typeof candidate === 'object') &&
    candidate !== null &&
    'from' in candidate &&
    typeof Reflect.get(candidate, 'from') === 'function'
  ) {
    return candidate as OriginConstructorLike;
  }
  return null;
}

function extractOrigin(originApi: OriginConstructorLike, candidate: unknown): OriginLike {
  try {
    return originApi.from(candidate);
  } catch (err) {
    if (typeof MessageEvent !== 'undefined' && candidate instanceof MessageEvent) {
      return originApi.from(candidate.origin);
    }
    throw err;
  }
}

export function isTrustedSameOrigin(event: MessageEvent): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const originApi = getOriginApi();
    if (originApi) {
      return extractOrigin(originApi, event).isSameOrigin(originApi.from(window));
    }
    const candidateUrl = new URL(event.origin);
    const trustedUrl = new URL(window.location.href);
    return candidateUrl.origin !== 'null' && candidateUrl.origin === trustedUrl.origin;
  } catch {
    return false;
  }
}

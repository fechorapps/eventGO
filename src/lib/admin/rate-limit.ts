// Límite de intentos fallidos en memoria, por clave (la IP). Basta para un
// solo contenedor; si algún día hay varias réplicas, habría que moverlo a la
// base o a Redis.
export function createAttemptLimiter({ max, windowMs }: { max: number; windowMs: number }) {
  const failures = new Map<string, { count: number; since: number }>();

  return {
    blocked(key: string, now: number): boolean {
      const entry = failures.get(key);
      if (!entry) return false;
      if (now - entry.since > windowMs) {
        failures.delete(key);
        return false;
      }
      return entry.count >= max;
    },
    fail(key: string, now: number): void {
      const entry = failures.get(key);
      if (!entry || now - entry.since > windowMs) failures.set(key, { count: 1, since: now });
      else entry.count += 1;
      if (failures.size > 10_000) failures.clear(); // tope de memoria
    },
    reset(key: string): void {
      failures.delete(key);
    },
  };
}

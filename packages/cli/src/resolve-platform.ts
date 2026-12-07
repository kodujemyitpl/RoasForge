import { listAdapters } from "@roasforge/adapters";
import type { AdapterMeta } from "@roasforge/core";

const needle = (s: string) => s.toLowerCase().replace(/[^a-z0-9_]/g, "_");

export function resolveAdapterMeta(platformInput: string): AdapterMeta | undefined {
  const norm = needle(platformInput);
  return listAdapters().find(
    (m) =>
      m.id === platformInput ||
      m.id === norm ||
      m.aliases.some((a) => needle(a) === norm || a === platformInput),
  );
}
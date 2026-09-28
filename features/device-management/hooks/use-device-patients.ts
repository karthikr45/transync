"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { legacyDeviceApi } from "../api/legacy-device-api";
import type { DeviceUser } from "../legacy-contracts";

/** Shared provider/monitor directory; latest request wins and unmount cancels work. */
export function useDevicePatients(limit: number) {
  const [users, setUsers] = useState<DeviceUser[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  const load = useCallback(
    async (nextOffset = 0) => {
      pending.current?.abort();
      const controller = new AbortController();
      pending.current = controller;
      setLoading(true);
      setError(null);
      try {
        const data = await legacyDeviceApi.listDeviceUsers(
          { LIMIT: limit, OFFSET: nextOffset },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setUsers(data.users);
        setTotal(data.total);
        setOffset(data.offset);
      } catch (error) {
        if (!controller.signal.aborted)
          setError(error instanceof Error ? error.message : "Failed to load users.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [limit],
  );
  useEffect(() => {
    void load();
    return () => pending.current?.abort();
  }, [load]);
  const query = q.toLowerCase();
  const filtered = users.filter((user) =>
    [user.firstName, user.lastName, user.email, user.deviceId].some((value) =>
      value?.toLowerCase().includes(query),
    ),
  );
  return { users, total, offset, q, setQ, loading, error, load, filtered };
}

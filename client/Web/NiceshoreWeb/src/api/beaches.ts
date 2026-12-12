import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "./client";
import type { Beach, BeachDetailResponse, NearbyResponse } from "./types";

export const keys = {
  beaches: ["beaches"] as const,
  beach: (id: string) => ["beaches", id] as const,
  saved: ["saved-beaches"] as const,
  nearby: (lat: number, lon: number, radiusKm: number) =>
    ["beaches", "nearby", lat, lon, radiusKm] as const,
};

// Every beach request costs WorldTides credits on the server, so keep results for 5 minutes.
const FIVE_MIN = 5 * 60_000;

/** Only the beaches within radiusKm of the given point, closest first (the server does the filtering). */
export function useNearbyBeaches(
  coords: { lat: number; lon: number },
  radiusKm: number,
) {
  const { lat, lon } = coords;
  return useQuery({
    queryKey: keys.nearby(lat, lon, radiusKm),
    queryFn: () => {
      const params = new URLSearchParams({
        lat: String(lat),
        lon: String(lon),
        radius_km: String(radiusKm),
      });
      return api<NearbyResponse>(`/beaches/nearby?${params}`);
    },
    // Changing the radius keeps the old list on screen until the new one arrives.
    placeholderData: keepPreviousData,
    staleTime: FIVE_MIN,
  });
}

export function useBeaches() {
  return useQuery({
    queryKey: keys.beaches,
    queryFn: () =>
      api<{ beaches: Beach[] }>("/beaches/getAllBeaches").then(
        (r) => r.beaches,
      ),
    staleTime: FIVE_MIN,
  });
}

export function useBeach(id: string | undefined) {
  return useQuery({
    queryKey: keys.beach(id ?? ""),
    queryFn: () => api<BeachDetailResponse>(`/beaches/getbeach/${id}`),
    enabled: !!id,
    staleTime: FIVE_MIN,
  });
}

export function useSavedBeaches() {
  return useQuery({
    queryKey: keys.saved,
    queryFn: () =>
      api<{ beaches: Beach[] }>("/saved-beaches").then((r) => r.beaches),
    staleTime: FIVE_MIN,
  });
}

/** Save or unsave; the UI updates instantly and rolls back if the server refuses. */
export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ beach, saved }: { beach: Beach; saved: boolean }) =>
      saved
        ? api(`/saved-beaches/${beach.id}`, { method: "DELETE" })
        : api("/saved-beaches", {
            method: "POST",
            body: JSON.stringify({ beach_id: beach.id }),
          }),
    onMutate: async ({ beach, saved }) => {
      await qc.cancelQueries({ queryKey: keys.saved });
      const previous = qc.getQueryData<Beach[]>(keys.saved);
      qc.setQueryData<Beach[]>(keys.saved, (old = []) =>
        saved ? old.filter((b) => b.id !== beach.id) : [...old, beach],
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => qc.setQueryData(keys.saved, ctx?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.saved }),
  });
}

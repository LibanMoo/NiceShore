import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keys } from "./beaches";
import { api } from "./client";
import type { Beach, User } from "./types";

/** What the server accepts when a beach is created or edited. */
export type BeachInput = {
  name: string;
  description: string;
  latitude: string;
  longitude: string;
  status: string;
  image_url: string;
  timezone: string;
};

/**
 * Is the signed-in user an admin? This only decides what to show: the server
 * checks the role again on every create, edit and delete.
 */
export function useIsAdmin() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ user: User; roles: string[] }>("/auth/me"),
    select: (me) =>
      me.roles.includes("admin") || me.roles.includes("super_admin"),
    staleTime: 5 * 60_000,
  });
}

/** Creates a beach, or edits the one with the given id. */
export function useSaveBeach(id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BeachInput) =>
      id
        ? api(`/beaches/${id}`, { method: "PUT", body: JSON.stringify(input) })
        : api("/beaches/create", {
            method: "POST",
            body: JSON.stringify(input),
          }),
    onSuccess: (_result, input) => {
      // Show an edit in the list straight away; the refetch brings the new tides.
      if (id) {
        qc.setQueryData<Beach[]>(keys.beaches, (old) =>
          old?.map((b) => (b.id === id ? { ...b, ...input } : b)),
        );
      }
      void qc.invalidateQueries({ queryKey: keys.beaches });
      void qc.invalidateQueries({ queryKey: keys.saved });
    },
  });
}

export function useDeleteBeach() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/beaches/${id}`, { method: "DELETE" }),
    onSuccess: (_result, id) => {
      qc.setQueryData<Beach[]>(keys.beaches, (old) =>
        old?.filter((b) => b.id !== id),
      );
      void qc.invalidateQueries({ queryKey: keys.beaches });
      void qc.invalidateQueries({ queryKey: keys.saved });
    },
  });
}

import { useSession } from "next-auth/react";
import type { Action, Resource, Role } from "@/lib/capabilities";
import { canDo } from "@/lib/capabilities";

export function useRole(): Role | undefined {
  const { data } = useSession();
  return (data?.user as any)?.role as Role | undefined;
}

export function useCan(resource: Resource, action: Action): boolean {
  const role = useRole();
  return canDo(role, resource, action);
}

export function useCanAny(resource: Resource, actions: Action[]): boolean {
  const role = useRole();
  return actions.some((a) => canDo(role, resource, a));
}
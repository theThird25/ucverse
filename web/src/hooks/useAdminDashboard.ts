import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import { dashboardService } from "@/services/dashboard.service";

import type {
    DashboardResponse,
} from "@/types/dashboard.types";

interface DashboardState {

  owner: string;

  data: DashboardResponse | null;

  loading: boolean;

  error: string;

}

export function useAdminDashboard() {

  const { user } = useAuth();

  const uid =
    user?.role === "ADMIN"
      ? user.uid
      : "";

  const [state, setState] =
    useState<DashboardState>({

      owner: "",

      data: null,

      loading: true,

      error: "",

    });

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {

    setState(previous => ({ ...previous, loading: true, error: "" }));
    setRevision(
      (previous) => previous + 1
    );

  }, []);

  useEffect(() => {

    if (!uid) return;

    let active = true;

    const controller =
      new AbortController();

    dashboardService

      .getDashboard(controller.signal)

      .then((result) => {

        if (!active) return;

        setState({

          owner: uid,

          data: result,

          loading: false,

          error: "",

        });

      })

      .catch((err) => {

        if (
          !active ||
          controller.signal.aborted
        ) {

          return;

        }

        setState((previous) => ({

          data: previous.owner === uid ? previous.data : null,

          owner: uid,

          loading: false,

          error:
            err instanceof Error
              ? err.message
              : "Unable to load dashboard statistics.",

        }));

      });

    return () => {

      active = false;

      controller.abort();

    };

  }, [uid, revision]);

  return {

    dashboard:
      state.owner === uid
        ? state.data
        : null,

    loading:
      Boolean(uid) &&
      (
        state.owner !== uid ||
        state.loading
      ),

    error:
      state.owner === uid
        ? state.error
        : "",

    refresh,

  };

}
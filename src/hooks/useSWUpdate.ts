import { useCallback, useEffect, useState } from 'react';

export interface SWUpdateState {
  hasUpdate: boolean;
  applyUpdate: () => void;
}

export function useSWUpdate(): SWUpdateState {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let activeRegistration: ServiceWorkerRegistration | null = null;
    let refreshing = false;

    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const monitorInstalling = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          setWaitingWorker(worker);
        }
      });
    };

    const handleUpdateFound = () => {
      if (activeRegistration) {
        monitorInstalling(activeRegistration.installing);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && activeRegistration) {
        activeRegistration.update().catch(() => undefined);
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg) return;
        activeRegistration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(reg.waiting);
        }
        reg.addEventListener('updatefound', handleUpdateFound);
        reg.update().catch(() => undefined);
      })
      .catch(() => undefined);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (activeRegistration) {
        activeRegistration.removeEventListener('updatefound', handleUpdateFound);
      }
    };
  }, []);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) {
      window.location.reload();
      return;
    }
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }, [waitingWorker]);

  return {
    hasUpdate: waitingWorker !== null,
    applyUpdate,
  };
}

// hooks/usePolling.ts
import { useEffect, useRef } from 'react';

// Centralized configuration
export const POLLING_CONFIG = {
    DEFAULT_INTERVAL: 5000,
    ENABLED: true, // Master switch to kill all polling if needed
};

/**
 * reliable polling hook that stops when component unmounts
 * @param callback Function to call on each tick
 * @param intervalMs Time in ms (default: 5000)
 * @param condition If true, polling runs. If false, it stops.
 */
export function usePolling(
    callback: () => void,
    condition: boolean,
    intervalMs: number = POLLING_CONFIG.DEFAULT_INTERVAL
) {
    const savedCallback = useRef(callback);

    // Remember the latest callback
    useEffect(() => {
        savedCallback.current = callback;
    }, [callback]);

    useEffect(() => {
        // If master switch corresponds to false, or local condition is false, don't poll
        if (!POLLING_CONFIG.ENABLED || !condition) {
            return;
        }

        const tick = () => {
            if (savedCallback.current) {
                savedCallback.current();
            }
        };

        const id = setInterval(tick, intervalMs);

        // Cleanup on unmount or when condition changes
        return () => clearInterval(id);
    }, [condition, intervalMs]);
}

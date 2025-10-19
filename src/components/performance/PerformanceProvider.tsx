"use client";

import React, { useEffect } from "react";
import { initSentry } from "@/lib/monitoring/sentry";
import { usePerformanceMonitor } from "@/utils/performanceMonitor";

interface PerformanceProviderProps {
  children?: React.ReactNode;
}

export const PerformanceProvider: React.FC<PerformanceProviderProps> = ({ children }) => {
  const { startMonitoring, stopMonitoring } = usePerformanceMonitor();

  useEffect(() => {
    initSentry();

    const shouldMonitor =
      process.env.NODE_ENV === "development" ||
      process.env.NEXT_PUBLIC_PERFORMANCE_MONITORING === "true";

    if (shouldMonitor) {
      console.log("🚀 Performance monitoring started");
      startMonitoring();

      return () => {
        console.log("⏹️ Performance monitoring stopped");
        stopMonitoring();
      };
    }
  }, [startMonitoring, stopMonitoring]);

  return <>{children}</>;
};

import * as Sentry from "@sentry/nextjs";

let initialized = false;

export const initSentry = () => {
  if (initialized || !process.env.NEXT_PUBLIC_SENTRY_DSN) {
    return;
  }

  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
  });

  initialized = true;
};

export { Sentry };

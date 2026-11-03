import puppeteer, { type Browser } from "puppeteer";

const LAUNCH_FLAGS = ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"];

let browserPromise: Promise<Browser> | null = null;

/** One Chromium instance for the process; routes open a page per request. */
export function getBrowser(): Promise<Browser> {
  browserPromise ??= puppeteer
    .launch({ headless: true, args: LAUNCH_FLAGS })
    .catch((error: unknown) => {
      browserPromise = null;
      throw error;
    });

  return browserPromise;
}

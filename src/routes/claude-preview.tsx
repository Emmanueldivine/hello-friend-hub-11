import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error Preview JSX is imported from the user's archive.
import ClaudeApp from "@/claude-preview/App.jsx";

const PREVIEW_STORAGE_PREFIX = "unieveryhelp:claude-preview:";

function scopedStorage(storage: Storage): Storage {
  const keys = () => {
    const result: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(PREVIEW_STORAGE_PREFIX)) result.push(key);
    }
    return result;
  };

  return new Proxy(storage, {
    get(target, property) {
      if (property === "length") return keys().length;
      if (property === "key") {
        return (index: number) => keys()[index]?.slice(PREVIEW_STORAGE_PREFIX.length) ?? null;
      }
      if (property === "getItem") {
        return (key: string) => storage.getItem(PREVIEW_STORAGE_PREFIX + key);
      }
      if (property === "setItem") {
        return (key: string, value: string) => storage.setItem(PREVIEW_STORAGE_PREFIX + key, value);
      }
      if (property === "removeItem") {
        return (key: string) => storage.removeItem(PREVIEW_STORAGE_PREFIX + key);
      }
      if (property === "clear") {
        return () => keys().forEach((key) => storage.removeItem(key));
      }
      const value = Reflect.get(target, property, target) as unknown;
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, property, value) {
      if (typeof property === "string") {
        storage.setItem(PREVIEW_STORAGE_PREFIX + property, String(value));
        return true;
      }
      return Reflect.set(target, property, value, target);
    },
    deleteProperty(_target, property) {
      if (typeof property === "string") {
        storage.removeItem(PREVIEW_STORAGE_PREFIX + property);
        return true;
      }
      return false;
    },
  });
}

function installPreviewBoundary() {
  const localDescriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
  const sessionDescriptor = Object.getOwnPropertyDescriptor(window, "sessionStorage");
  const fetchDescriptor = Object.getOwnPropertyDescriptor(window, "fetch");
  if (!localDescriptor?.configurable || !sessionDescriptor?.configurable) return null;

  try {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: scopedStorage(window.localStorage),
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      value: scopedStorage(window.sessionStorage),
    });
    window.fetch = async () =>
      new Response(JSON.stringify({ ok: false, error: "This design preview is not connected to live services." }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      });
  } catch {
    if (localDescriptor) Object.defineProperty(window, "localStorage", localDescriptor);
    if (sessionDescriptor) Object.defineProperty(window, "sessionStorage", sessionDescriptor);
    if (fetchDescriptor) Object.defineProperty(window, "fetch", fetchDescriptor);
    return null;
  }

  return () => {
    if (localDescriptor) Object.defineProperty(window, "localStorage", localDescriptor);
    if (sessionDescriptor) Object.defineProperty(window, "sessionStorage", sessionDescriptor);
    if (fetchDescriptor) Object.defineProperty(window, "fetch", fetchDescriptor);
  };
}

function ClaudePreviewPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const restore = installPreviewBoundary();
    if (!restore) return undefined;
    setReady(true);
    return restore;
  }, []);

  return ready ? <ClaudeApp /> : <div className="min-h-screen bg-background" />;
}

export const Route = createFileRoute("/claude-preview")({
  head: () => ({
    meta: [
      { title: "Unieveryhelp — Claude Student Portal Preview" },
      { name: "description", content: "An isolated preview of the Claude-designed Unieveryhelp student portal." },
      { property: "og:title", content: "Unieveryhelp — Claude Student Portal Preview" },
      { property: "og:description", content: "An isolated design preview of the Unieveryhelp student portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClaudePreviewPage,
});
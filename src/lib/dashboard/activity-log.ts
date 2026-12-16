"use client";

import { useSyncExternalStore } from "react";

import {
  appendActivity,
  parseActivity,
  type ActivityEvent,
} from "@/lib/dashboard/activity";

const key = "prepbench.activity";
const eventName = "prepbench-activity";
const empty: ActivityEvent[] = [];
let cached = empty;
let seen = "\u0000";

function read(): ActivityEvent[] {
  if (typeof window === "undefined") return empty;
  let raw = "";
  try {
    raw = window.localStorage.getItem(key) ?? "";
  } catch {
    raw = "";
  }
  if (raw === seen) return cached;
  seen = raw;
  cached = parseActivity(raw || null);
  return cached;
}

function subscribe(listener: () => void) {
  const onChange = () => listener();
  window.addEventListener(eventName, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function recordActivity(event: ActivityEvent) {
  if (typeof window === "undefined") return;
  const next = appendActivity(read(), event);
  const raw = JSON.stringify({ version: 1, events: next });
  window.localStorage.setItem(key, raw);
  seen = raw;
  cached = next;
  window.dispatchEvent(new Event(eventName));
}

export function clearActivity() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
  seen = "";
  cached = empty;
  window.dispatchEvent(new Event(eventName));
}

export function useActivityLog() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

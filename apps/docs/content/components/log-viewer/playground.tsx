"use client";

import { type LogLine, LogViewer } from "@punctul/core/log-viewer";
import { definePlayground } from "@/components/playground/define-playground";

const MESSAGES = [
  ["info", "GET /health \u001b[32m200\u001b[0m 4ms"],
  ["debug", "cache hit for \u001b[36muser:42\u001b[0m"],
  ["warn", "pool is \u001b[33m90% full\u001b[0m"],
  ["error", "\u001b[31mtimeout\u001b[0m calling billing"],
] as const;

const LINES: LogLine[] = Array.from({ length: 400 }, (_, index) => {
  const [level, message] = MESSAGES[(index * 7) % MESSAGES.length]!;
  const second = String(index % 60).padStart(2, "0");
  return {
    id: index,
    level,
    message,
    time: `12:${String(Math.floor(index / 60)).padStart(2, "0")}:${second}`,
  };
});

interface LogViewerPlaygroundProps {
  height: number;
  followTail: boolean;
}

export const Playground = definePlayground<LogViewerPlaygroundProps>({
  component: "LogViewer",
  controls: {
    height: {
      demo: true,
      min: 200,
      max: 480,
      step: 20,
      default: 280,
      description: "Scroll area height",
    },
    followTail: { demo: true, default: true, description: "Stay on the newest line" },
  },
  snippet: (values) =>
    `<LogViewer lines={lines} height={${values.height}}${values.followTail ? "" : " followTail={false}"} />`,
  render: (values) => (
    <LogViewer lines={LINES} height={values.height} followTail={values.followTail} />
  ),
});

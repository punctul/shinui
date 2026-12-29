"use client";

import { DiffViewer } from "@punctul/core/diff-viewer";
import { definePlayground } from "@/components/playground/define-playground";

const BEFORE = [
  "service: api",
  "replicas: 2",
  "image: api:1.4.0",
  "env:",
  "  LOG_LEVEL: info",
  "  REGION: ap-southeast-1",
  "  TIMEOUT_MS: 3000",
  "  RETRIES: 2",
  "  CACHE: redis",
  "  QUEUE: sqs",
  "  TRACING: off",
  "health: /health",
].join("\n");

const AFTER = BEFORE.replace("api:1.4.0", "api:1.5.0").replace("TRACING: off", "TRACING: on");

interface DiffViewerPlaygroundProps {
  view: "unified" | "split";
  context: number;
}

export const Playground = definePlayground<DiffViewerPlaygroundProps>({
  component: "DiffViewer",
  controls: {
    view: { demo: true, options: ["unified", "split"], default: "unified" },
    context: { demo: true, min: 0, max: 5, step: 1, default: 1 },
  },
  snippet: (values) =>
    `<DiffViewer title="deploy.yaml" before={before} after={after} view="${values.view}" context={${values.context}} />`,
  render: (values) => (
    <DiffViewer
      title="deploy.yaml"
      before={BEFORE}
      after={AFTER}
      view={values.view}
      context={values.context}
    />
  ),
});

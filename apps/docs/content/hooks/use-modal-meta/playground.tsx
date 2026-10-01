"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useModalMeta } from "@punctul/primitives/overlay";
import { useEffect } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_LABEL_CLASS, DEMO_PANEL_CLASS, DEMO_ROW_CLASS } from "../demo-styles";

interface UseModalMetaPlaygroundProps {
  showTitle: boolean;
  showDescription: boolean;
}

function ModalMetaDemo({ showTitle, showDescription }: UseModalMetaPlaygroundProps) {
  const {
    contentId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setHasTitle,
    setHasDescription,
  } = useModalMeta("demo");

  useEffect(() => {
    setHasTitle(showTitle);
  }, [showTitle, setHasTitle]);

  useEffect(() => {
    setHasDescription(showDescription);
  }, [showDescription, setHasDescription]);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Modal ARIA Bookkeeping</span>
      </div>

      <div
        id={contentId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasTitle ? titleId : undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className="rounded-lg border border-border bg-surface p-lg shadow-lg"
      >
        {hasTitle && (
          <h3 id={titleId} className="text-shin-xl font-bold m-0 mb-2xs">
            Discard changes?
          </h3>
        )}
        {hasDescription && (
          <p id={descriptionId} className="text-shin-sm text-foreground-muted m-0">
            Unsaved edits will be permanently lost.
          </p>
        )}
      </div>

      <div className={DEMO_PANEL_CLASS}>
        <div className="flex items-center justify-between">
          <span>contentId</span>
          <InlineCode>{contentId}</InlineCode>
        </div>
        <div className="flex items-center justify-between">
          <span>aria-labelledby</span>
          <InlineCode>{hasTitle ? titleId : "omitted"}</InlineCode>
        </div>
        <div className="flex items-center justify-between">
          <span>aria-describedby</span>
          <InlineCode>{hasDescription ? descriptionId : "omitted"}</InlineCode>
        </div>
        <div className="flex items-center gap-xs">
          <Badge variant={hasTitle ? "solid" : "soft"}>hasTitle: {String(hasTitle)}</Badge>
          <Badge variant={hasDescription ? "solid" : "soft"}>
            hasDescription: {String(hasDescription)}
          </Badge>
        </div>
      </div>
    </>
  );
}

export const Playground = definePlayground<UseModalMetaPlaygroundProps>({
  component: "useModalMeta",
  inspectorTitle: "Hook Parameters",
  controls: {
    showTitle: {
      default: true,
      description: "Whether a Title is currently rendered inside the modal",
    },
    showDescription: {
      default: true,
      description: "Whether a Description is currently rendered inside the modal",
    },
  },
  snippet: (_values) =>
    `import { useModalMeta } from "@punctul/primitives/overlay";\n\nconst {\n  contentId,\n  titleId,\n  descriptionId,\n  hasTitle,\n  hasDescription,\n  setHasTitle,\n  setHasDescription,\n} = useModalMeta("dialog");\n\nreturn (\n  <div\n    id={contentId}\n    role="dialog"\n    aria-modal="true"\n    aria-labelledby={hasTitle ? titleId : undefined}\n    aria-describedby={hasDescription ? descriptionId : undefined}\n  >\n    {/* Title/Description register their presence on mount */}\n  </div>\n);`,
  render: (values) => (
    <ModalMetaDemo key={`${values.showTitle}-${values.showDescription}`} {...values} />
  ),
});

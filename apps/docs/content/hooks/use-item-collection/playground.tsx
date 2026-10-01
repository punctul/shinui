"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useItemCollection } from "@punctul/primitives/state";
import { useEffect, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import {
  DEMO_CAPTION_CLASS,
  DEMO_LABEL_CLASS,
  DEMO_PANEL_CLASS,
  DEMO_ROW_CLASS,
} from "../demo-styles";

interface UseItemCollectionPlaygroundProps {
  startCount: number;
}

interface CollectionItem {
  label: string;
}

function ItemCollectionDemo({ startCount }: UseItemCollectionPlaygroundProps) {
  const [count, setCount] = useState(startCount);
  const collection = useItemCollection<CollectionItem>();
  const { registerItem } = collection;

  useEffect(() => {
    const ids = Array.from({ length: count }, (_, index) => `item-${index}`);
    const cleanups = ids.map((id) => registerItem(id, { label: `Item ${id.split("-")[1]}` }));
    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [count, registerItem]);

  const handleAdd = () => {
    setCount((prev) => prev + 1);
  };

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Ordered, Id-Keyed Registry</span>
        <div className="flex items-center gap-xs">
          <Badge variant="outline">items: {collection.items.size}</Badge>
          <Badge variant="outline">orderedIds: {collection.orderedIds.length}</Badge>
        </div>
      </div>

      <div className={DEMO_PANEL_CLASS}>
        <div className="text-shin-sm text-foreground-muted">orderedIds</div>
        <div className="flex flex-wrap gap-2xs">
          {collection.orderedIds.map((id) => (
            <InlineCode key={id}>
              {id} → {collection.getItem(id)?.label}
            </InlineCode>
          ))}
          {collection.orderedIds.length === 0 && (
            <span className="text-shin-sm text-foreground-muted">No items registered.</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-sm">
        <Button variant="outline" density="compact" onClick={handleAdd}>
          Register item
        </Button>
        <Button
          variant="ghost"
          density="compact"
          disabled={count === 0}
          onClick={() => setCount((prev) => Math.max(0, prev - 1))}
        >
          Unregister last
        </Button>
        <Button variant="ghost" density="compact" onClick={() => setCount(startCount)}>
          Reset
        </Button>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        <InlineCode>useItemCollection</InlineCode> keeps items in first-registration order when no
        node is provided; pass an element node to order by its document position at registration.
        Registration hands back an unregister cleanup, so conditionally rendered items never leave
        stale entries behind.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseItemCollectionPlaygroundProps>({
  component: "useItemCollection",
  inspectorTitle: "Hook Parameters",
  controls: {
    startCount: {
      min: 0,
      max: 8,
      step: 1,
      default: 3,
      description: "Number of items registered on first render",
    },
  },
  snippet: (values) =>
    `import { useItemCollection } from "@punctul/primitives/state";\n\nconst { items, orderedIds, registerItem, unregisterItem, getItem } =\n  useItemCollection<{ label: string }>();\n\nuseEffect(() => {\n  // registerItem returns an unregister cleanup\n  const cleanups = ids.map((id) => registerItem(id, { label: id }));\n  return () => cleanups.forEach((cleanup) => cleanup());\n}, [ids, registerItem]);\n\n// Pass the element node to order by document position at registration:\n// registerItem(id, item, element)\n\n// O(1) metadata lookup\nconst item = getItem("item-0"); // start with ${values.startCount} items`,
  render: (values) => <ItemCollectionDemo key={values.startCount} {...values} />,
});

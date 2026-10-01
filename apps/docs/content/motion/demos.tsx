"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { Toaster, toast } from "@punctul/core/toast";
import { useState } from "react";

/** Badge counter pop — the count span remounts and replays shin-scale-in. */
export function CounterDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex items-center gap-md">
      <Badge color="primary" count={count} />
      <Button variant="outline" density="compact" onClick={() => setCount((c) => c + 1)}>
        Increment
      </Button>
      <Button variant="outline" density="compact" onClick={() => setCount(0)}>
        Reset
      </Button>
    </div>
  );
}

/** Sliding indicator — the pill and underline glide between triggers. */
export function TabsMotionDemo() {
  return (
    <div className="flex flex-col gap-xl">
      <Tabs defaultValue="overview" variant="pill">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Pill variant — indicator slides with a spring.</TabsContent>
        <TabsContent value="performance">Composited transform, zero reflow.</TabsContent>
        <TabsContent value="settings">Panel swaps fade in from below.</TabsContent>
      </Tabs>
      <Tabs defaultValue="overview" variant="line">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Line variant — underline glides between tabs.</TabsContent>
        <TabsContent value="performance">Respects prefers-reduced-motion.</TabsContent>
        <TabsContent value="settings">Fully token-driven durations.</TabsContent>
      </Tabs>
    </div>
  );
}

/** Toast enter/exit + stack shift — remaining cards glide up as one leaves. */
export function ToastMotionDemo() {
  return (
    <div className="flex items-center gap-md">
      <Button
        variant="outline"
        density="compact"
        onClick={() => toast("Motion event", { description: "Enter, exit and stack shift." })}
      >
        Push toast
      </Button>
      <Toaster position="bottom-right" closeButton />
    </div>
  );
}

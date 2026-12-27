"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { CreditCard, KeyRound, User } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface TabsPlaygroundProps {
  variant: "soft" | "line" | "outline";
  color: string;
  density: "compact" | "default" | "ultra";
  orientation: "horizontal" | "vertical";
  showIcons: boolean;
}

export const Playground = definePlayground<TabsPlaygroundProps>({
  component: "Tabs",
  controls: {
    variant: {
      options: ["soft", "line", "outline"],
      default: "soft",
      description: "Visual tab style",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "danger"],
      description: "Active tab indicator and highlight token",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
      description: "Padding and typography density scale",
    },
    orientation: {
      options: ["horizontal", "vertical"],
      default: "horizontal",
      description: "Layout direction of the tab list",
    },
    showIcons: {
      default: true,
      description: "Include icons in tab triggers",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    return `<Tabs defaultValue="account" variant="${values.variant}" density="${values.density}" orientation="${values.orientation}"${colorAttr}>
  <TabsList>
    <TabsTrigger value="account">${values.showIcons ? "\n      <User size={14} />" : ""}
      <span>Account</span>
    </TabsTrigger>
    <TabsTrigger value="password">${values.showIcons ? "\n      <KeyRound size={14} />" : ""}
      <span>Password</span>
    </TabsTrigger>
    <TabsTrigger value="billing">${values.showIcons ? "\n      <CreditCard size={14} />" : ""}
      <span>Billing</span>
    </TabsTrigger>
  </TabsList>
  <TabsContent value="account">
    <Text variant="muted">Manage your profile and connected accounts.</Text>
  </TabsContent>
  <TabsContent value="password">
    <Text variant="muted">Change your password and 2FA credentials.</Text>
  </TabsContent>
  <TabsContent value="billing">
    <Text variant="muted">Manage payment methods and invoices.</Text>
  </TabsContent>
</Tabs>`;
  },
  render: (values) => (
    <Tabs
      defaultValue="account"
      variant={values.variant}
      color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
      density={values.density}
      orientation={values.orientation}
    >
      <TabsList>
        <TabsTrigger value="account">
          {values.showIcons && <User size={ICONS.sm} aria-hidden="true" />}
          <span>Account</span>
        </TabsTrigger>
        <TabsTrigger value="password">
          {values.showIcons && <KeyRound size={ICONS.sm} aria-hidden="true" />}
          <span>Password</span>
        </TabsTrigger>
        <TabsTrigger value="billing">
          {values.showIcons && <CreditCard size={ICONS.sm} aria-hidden="true" />}
          <span>Billing</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Text variant="muted">Manage your profile and connected accounts.</Text>
      </TabsContent>
      <TabsContent value="password">
        <Text variant="muted">Change your password and 2FA credentials.</Text>
      </TabsContent>
      <TabsContent value="billing">
        <Text variant="muted">Manage payment methods and invoices.</Text>
      </TabsContent>
    </Tabs>
  ),
});

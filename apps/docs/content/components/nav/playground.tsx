"use client";

import { Nav, NavLabel, NavLink, NavSection, type NavVariant } from "@punctul/core/nav";
import { definePlayground } from "@/components/playground/define-playground";

interface NavPlaygroundProps {
  orientation: "horizontal" | "vertical";
  variant: NavVariant;
  isActive: boolean;
}

export const Playground = definePlayground<NavPlaygroundProps>({
  component: "Nav",
  module: "@punctul/core/nav",
  controls: {
    orientation: {
      options: ["vertical", "horizontal"],
      default: "vertical",
    },
    variant: {
      options: ["plain", "pill"],
      default: "plain",
    },
    isActive: {
      default: true,
      demo: true,
    },
  },
  render: (values) => {
    if (values.orientation === "horizontal") {
      return (
        <Nav
          aria-label="Demo navigation"
          orientation="horizontal"
          variant={values.variant}
          className="gap-md"
        >
          <NavLink href="#nav" isActive={values.isActive}>
            Components
          </NavLink>
          <NavLink href="#nav">Hooks</NavLink>
          <NavLink href="#nav">Benchmarks</NavLink>
        </Nav>
      );
    }

    return (
      <Nav aria-label="Demo navigation" variant={values.variant} className="w-55 gap-xs">
        <NavSection className="gap-xs" label="Getting started">
          <NavLabel>Getting started</NavLabel>
          <NavLink href="#nav" isActive={values.isActive}>
            Introduction
          </NavLink>
          <NavLink href="#nav">Installation</NavLink>
        </NavSection>
        <NavSection className="gap-xs" label="Primitives">
          <NavLabel>Primitives</NavLabel>
          <NavLink href="#nav">Button</NavLink>
          <NavLink href="#nav">Modal</NavLink>
        </NavSection>
      </Nav>
    );
  },
});

import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../Breadcrumb";

describe("Breadcrumb (RSC Navigation Primitive)", () => {
  it("renders semantic nav and ol elements with accessible aria attributes", () => {
    render(
      <Breadcrumb data-testid="breadcrumb-root">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Settings</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const nav = screen.getByTestId("breadcrumb-root");
    expect(nav.tagName.toLowerCase()).toBe("nav");
    expect(nav.getAttribute("aria-label")).toBe("breadcrumb");

    const link = screen.getByText("Home");
    expect(link.getAttribute("href")).toBe("/");

    const page = screen.getByText("Settings");
    expect(page.getAttribute("aria-current")).toBe("page");
  });
});

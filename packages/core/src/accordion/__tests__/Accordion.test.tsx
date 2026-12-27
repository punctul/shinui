import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "..";

describe("Accordion (Server Component & Web Platform Native)", () => {
  test("renders native <details> with shared name attribute for single accordion", () => {
    render(
      <Accordion name="faq-group" type="single" density="compact">
        <AccordionItem value="item-1">
          <AccordionTrigger>What is ShinUI?</AccordionTrigger>
          <AccordionContent>A modern lightweight React UI library.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Why Web Platform First?</AccordionTrigger>
          <AccordionContent>To eliminate unnecessary JS bloatware.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const detailsElements = document.querySelectorAll("details");
    expect(detailsElements.length).toBe(2);

    // Both items must have the group name inherited
    expect(detailsElements[0]?.getAttribute("name")).toBe("faq-group");
    expect(detailsElements[1]?.getAttribute("name")).toBe("faq-group");

    // Check trigger text
    const trigger1 = screen.getByText("What is ShinUI?");
    expect(trigger1).toBeDefined();

    // Toggle item 1
    expect(detailsElements[0]?.open).toBe(false);
    const firstDetail = detailsElements[0];
    if (firstDetail) {
      firstDetail.open = true; // Simulating browser native toggle in HappyDOM
    }
    expect(detailsElements[0]?.open).toBe(true);
  });

  test("does not assign name attribute when type='multiple'", () => {
    render(
      <Accordion type="multiple">
        <AccordionItem value="item-1">
          <AccordionTrigger>Item 1</AccordionTrigger>
          <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const details = document.querySelector("details");
    expect(details?.getAttribute("name")).toBeNull();
  });

  test("renders value as data-value on <details> and omits it when absent", () => {
    render(
      <Accordion>
        <AccordionItem value="item-1">
          <AccordionTrigger>With value</AccordionTrigger>
          <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTrigger>Without value</AccordionTrigger>
          <AccordionContent>Content 2</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const details = document.querySelectorAll("details");
    expect(details.length).toBe(2);
    expect(document.querySelector('details[data-value="item-1"]')).not.toBeNull();
    expect(details[1]?.hasAttribute("data-value")).toBe(false);
  });
});

import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { DescriptionList } from "../index";

describe("DescriptionList", () => {
  it("renders semantic term/description pairs with orientation and density attributes", () => {
    render(
      <DescriptionList orientation="horizontal" density="compact" divided>
        <DescriptionList.Item>
          <DescriptionList.Term>Status</DescriptionList.Term>
          <DescriptionList.Description>Active</DescriptionList.Description>
        </DescriptionList.Item>
        <DescriptionList.Item>
          <DescriptionList.Term>Region</DescriptionList.Term>
          <DescriptionList.Description>us-east-1</DescriptionList.Description>
        </DescriptionList.Item>
      </DescriptionList>,
    );

    const list = document.querySelector("dl") as HTMLDListElement;
    expect(list.tagName).toBe("DL");
    expect(list.getAttribute("data-orientation")).toBe("horizontal");
    expect(list.getAttribute("data-density")).toBe("compact");
    expect(list.getAttribute("data-divided")).toBe("true");
    expect(screen.getByText("Status").tagName).toBe("DT");
    expect(screen.getByText("Active").tagName).toBe("DD");
    expect(screen.getAllByRole("term")).toHaveLength(2);
    expect(screen.getAllByRole("definition")).toHaveLength(2);
  });

  it("omits the divider attribute by default", () => {
    render(
      <DescriptionList>
        <DescriptionList.Item>
          <DescriptionList.Term>Owner</DescriptionList.Term>
          <DescriptionList.Description>Platform</DescriptionList.Description>
        </DescriptionList.Item>
      </DescriptionList>,
    );

    expect(document.querySelector("dl")?.getAttribute("data-divided")).toBeNull();
    expect(document.querySelector("dl")?.getAttribute("data-density")).toBe("compact");
  });
});

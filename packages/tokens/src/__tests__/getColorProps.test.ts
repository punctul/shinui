import { describe, expect, test } from "bun:test";
import { getColorProps, SHIN_INTENT_COLORS } from "../index";

describe("@punctul/tokens - getColorProps & Intent Channel", () => {
  test("returns empty object when color is undefined and no style", () => {
    expect(getColorProps(undefined)).toEqual({});
  });

  test("preserves existing style when color is undefined", () => {
    const userStyle = { display: "flex", margin: "10px" };
    expect(getColorProps(undefined, userStyle)).toEqual({
      style: userStyle,
    });
  });

  test("produces zero inline style and data-color for all predefined intent tokens", () => {
    for (const intent of SHIN_INTENT_COLORS) {
      const props = getColorProps(intent);
      expect(props["data-color"]).toBe(intent);
      expect(props.style).toBeUndefined();
    }
  });

  test("preserves custom style when intent color is provided", () => {
    const userStyle = { zIndex: 10 };
    const props = getColorProps("accent", userStyle);
    expect(props["data-color"]).toBe("accent");
    expect(props.style).toEqual(userStyle);
  });

  test("produces data-color='custom' and --shin-c inline variable for custom colors", () => {
    const customColors = [
      "#6366f1",
      "rgb(16, 185, 129)",
      "var(--my-custom-color)",
      "oklch(0.6 0.2 150)",
    ];
    for (const color of customColors) {
      const props = getColorProps(color);
      expect(props["data-color"]).toBe("custom");
      expect(props.style).toEqual({
        "--shin-c": color,
      });
    }
  });

  test("ignores prototype property names in resolveColor/getColorProps", () => {
    const props = getColorProps("toString");
    expect(props["data-color"]).toBe("custom");
    expect(props.style).toEqual({ "--shin-c": "toString" });
  });

  test("merges custom color with existing user style", () => {
    const userStyle = { opacity: 0.8, fontSize: "14px" };
    const props = getColorProps("#f59e0b", userStyle);
    expect(props["data-color"]).toBe("custom");
    expect(props.style).toEqual({
      opacity: 0.8,
      fontSize: "14px",
      "--shin-c": "#f59e0b",
    });
  });
});

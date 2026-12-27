import { describe, expect, test } from "bun:test";
import { parseAnsi, stripAnsi } from "../ansi";

describe("parseAnsi", () => {
  test("returns a single plain segment for text without escapes", () => {
    expect(parseAnsi("hello")).toEqual([
      {
        text: "hello",
        bold: false,
        dim: false,
        italic: false,
        underline: false,
        fg: null,
        bg: null,
      },
    ]);
  });

  test("applies SGR styles and resets them", () => {
    const segments = parseAnsi("\u001b[1;31merror\u001b[0m ok");
    expect(segments).toHaveLength(2);
    expect(segments[0]).toMatchObject({ text: "error", bold: true, fg: "#cd3131" });
    expect(segments[1]).toMatchObject({ text: " ok", bold: false, fg: null });
  });

  test("supports 256-color and truecolor sequences", () => {
    const segments = parseAnsi("\u001b[38;5;196mA\u001b[38;2;1;2;3mB\u001b[0m");
    expect(segments[0]?.fg).toBe("#ff0000");
    expect(segments[1]?.fg).toBe("rgb(1 2 3)");
  });

  test("supports colon-form SGR extended color subparameters", () => {
    const segments = parseAnsi(
      "\u001b[38:2::255:0:0mA\u001b[38:5:196mB\u001b[48:2::1:2:3mC\u001b[0m",
    );
    expect(segments[0]).toMatchObject({ text: "A", fg: "rgb(255 0 0)" });
    expect(segments[1]).toMatchObject({ text: "B", fg: "#ff0000" });
    expect(segments[2]).toMatchObject({ text: "C", fg: "#ff0000", bg: "rgb(1 2 3)" });
  });

  test("treats colon-form underline subparameters as underline on and off", () => {
    expect(parseAnsi("\u001b[4:0mX")[0]?.underline).toBe(false);
    expect(parseAnsi("\u001b[4:3mX")[0]?.underline).toBe(true);

    const segments = parseAnsi("\u001b[4mX\u001b[4:0mY");
    expect(segments[0]).toMatchObject({ text: "X", underline: true });
    expect(segments[1]).toMatchObject({ text: "Y", underline: false });
  });

  test("ignores out-of-range 256-color indices and truncated extended sequences", () => {
    const outOfRange = parseAnsi("\u001b[38;5;300mbad");
    expect(outOfRange[0]?.fg).toBeNull();

    const truncated = parseAnsi("\u001b[1;31mred\u001b[38;2;255;0mnext");
    expect(truncated[1]).toMatchObject({ text: "next", bold: true, dim: false, fg: "#cd3131" });
  });

  test("stripAnsi removes SGR, non-SGR CSI, and OSC escape codes", () => {
    expect(stripAnsi("\u001b[31mCrash\u001b[0m in worker")).toBe("Crash in worker");
    expect(stripAnsi("\u001b[2K\u001b[1Gprogress 50%")).toBe("progress 50%");
    expect(stripAnsi("\u001b]8;;https://example.com\u0007click\u001b]8;;\u0007")).toBe("click");
    expect(parseAnsi("\u001b[2K\u001b]8;;https://example.com\u0007\u001b[31mhi\u001b[0m")).toEqual([
      {
        text: "hi",
        bold: false,
        dim: false,
        italic: false,
        underline: false,
        fg: "#cd3131",
        bg: null,
      },
    ]);
  });
});

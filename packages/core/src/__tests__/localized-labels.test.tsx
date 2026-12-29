import { describe, expect, it } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { BarChart } from "../bar-chart";
import { CandlestickChart } from "../candlestick-chart";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../combobox";
import { Command, CommandInput, CommandItem, CommandList } from "../command";
import { DatePicker } from "../date-picker";
import { DateTimePicker } from "../date-time-picker";
import { LineChart } from "../line-chart";
import { ScatterChart } from "../scatter-chart";
import { Toaster, toast } from "../toast";
import { Transfer } from "../transfer";

const DATE = new Date(2026, 0, 15);

describe("localized labels", () => {
  it("renames the clear button and popup of the date pickers", () => {
    render(
      <>
        <DatePicker defaultOpen defaultValue={DATE} clearLabel="Xóa ngày" dialogLabel="Chọn ngày" />
        <DatePicker
          mode="range"
          defaultOpen
          defaultValue={{ from: DATE, to: DATE }}
          clearLabel="Xóa khoảng"
          dialogLabel="Chọn khoảng"
        />
        <DateTimePicker
          defaultOpen
          defaultValue={DATE}
          clearLabel="Xóa giờ"
          dialogLabel="Chọn giờ"
        />
      </>,
    );
    for (const name of ["Xóa ngày", "Xóa khoảng", "Xóa giờ"]) {
      expect(screen.getByRole("button", { name })).toBeDefined();
    }
    for (const name of ["Chọn ngày", "Chọn khoảng", "Chọn giờ"]) {
      expect(document.querySelector(`[role="dialog"][aria-label="${name}"]`)).not.toBeNull();
    }
  });

  it("renames the combobox removal hint and the toast region", () => {
    render(
      <>
        <Combobox multiple defaultValue={["a"]} removeHint="Nhấn Backspace để xóa.">
          <ComboboxTrigger />
        </Combobox>
        <Toaster aria-label="Thông báo" />
      </>,
    );
    expect(screen.getByText("Nhấn Backspace để xóa.")).toBeDefined();
    act(() => {
      toast("Đã lưu", { duration: Number.POSITIVE_INFINITY });
    });
    expect(screen.getByRole("region", { name: "Thông báo" })).toBeDefined();
    act(() => toast.dismiss());
  });

  it("keeps the default region name when aria-label is explicitly undefined", () => {
    render(<Toaster aria-label={undefined} />);
    act(() => {
      toast("Saved", { duration: Number.POSITIVE_INFINITY });
    });
    expect(screen.getByRole("region", { name: "Notifications" })).toBeDefined();
    act(() => toast.dismiss());
  });

  it("passes panel titles to the transfer labels", () => {
    render(
      <Transfer
        searchable
        data={[{ value: "a", label: "A" }]}
        titles={[<b key="l">Nguồn</b>, "Đích"]}
        selectAllLabel={(title) => `Chọn tất cả ${title}`}
        filterLabel={(title) => `Lọc ${title}`}
      />,
    );
    for (const name of ["Nguồn", "Đích"]) {
      expect(screen.getByLabelText(`Chọn tất cả ${name}`)).toBeDefined();
      expect(screen.getByLabelText(`Lọc ${name}`)).toBeDefined();
    }
  });

  it("renames chart instructions, columns, and the size legend", () => {
    const { container } = render(
      <>
        <LineChart
          data={[1, 2]}
          onBrushChange={() => {}}
          brushLabels={{ instructions: "Kéo đường" }}
        />
        <BarChart
          data={[1, 2]}
          onBrushChange={() => {}}
          brushLabels={{ instructions: "Kéo cột" }}
        />
        <CandlestickChart
          data={[{ label: "T2", open: 1, high: 3, low: 0, close: 2 }]}
          labels={{ period: "Kỳ", open: "Mở", close: "Đóng" }}
        />
        <ScatterChart data={[{ x: 1, y: 1, z: 2 }]} sizeLegend sizeLegendLabel="Cỡ" />
      </>,
    );
    expect([...container.querySelectorAll("desc")].map((el) => el.textContent)).toEqual([
      "Kéo đường",
      "Kéo cột",
    ]);
    expect([...container.querySelectorAll("th")].map((el) => el.textContent)).toEqual(
      expect.arrayContaining(["Kỳ", "Mở", "High", "Low", "Đóng"]),
    );
    expect(screen.getByRole("list", { name: "Cỡ" })).toBeDefined();
    const candleSvg = container.querySelector(".shin-candlestick-chart-candle")!.closest("svg")!;
    fireEvent.keyDown(candleSvg, { key: "ArrowRight" });
    expect(screen.getByText("Mở")).toBeDefined();
    expect(screen.getByText("Đóng")).toBeDefined();
  });

  it("announces the brushed range with the localized text", () => {
    const { container } = render(
      <LineChart
        data={[1, 2, 3, 4]}
        onBrushChange={() => {}}
        brushLabels={{ visibleRange: (from, to) => `Từ ${from} đến ${to}` }}
      />,
    );
    const svg = container.querySelector("svg[data-brush]")!;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    fireEvent.keyDown(svg, { key: "ArrowRight", shiftKey: true });
    fireEvent.keyDown(svg, { key: "Enter" });
    expect(screen.getByText(/^Từ \d đến \d$/)).toBeDefined();
  });
});

describe("accent-insensitive default filters", () => {
  const options = () => screen.queryAllByRole("option").map((el) => el.textContent);

  it("matches in Combobox", () => {
    render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Tìm" />
          <ComboboxList>
            <ComboboxItem value="dn">Đà Nẵng</ComboboxItem>
            <ComboboxItem value="hn">Hà Nội</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    fireEvent.change(screen.getByPlaceholderText("Tìm"), { target: { value: "da nang" } });
    expect(options()).toEqual(["Đà Nẵng"]);
  });

  it("matches in Command, both composed and data-driven", () => {
    const { unmount } = render(
      <Command>
        <CommandInput placeholder="Tìm" />
        <CommandList>
          <CommandItem>Đà Nẵng</CommandItem>
          <CommandItem>Hà Nội</CommandItem>
        </CommandList>
      </Command>,
    );
    fireEvent.change(screen.getByPlaceholderText("Tìm"), { target: { value: "nang da" } });
    expect(options()).toEqual(["Đà Nẵng"]);
    unmount();

    render(
      <Command
        items={[
          { id: "dn", value: "Đà Nẵng" },
          { id: "hn", value: "Hà Nội", keywords: ["thủ đô"] },
        ]}
      >
        <CommandInput placeholder="Tìm" />
        <CommandList />
      </Command>,
    );
    fireEvent.change(screen.getByPlaceholderText("Tìm"), { target: { value: "thu do" } });
    expect(options()).toEqual(["Hà Nội"]);
  });

  it("matches in Transfer", () => {
    render(
      <Transfer
        searchable
        data={[
          { value: "dn", label: "Đà Nẵng" },
          { value: "hn", label: "Hà Nội" },
        ]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Filter Available"), { target: { value: "da nang" } });
    expect(screen.getByLabelText("Đà Nẵng")).toBeDefined();
    expect(screen.queryByLabelText("Hà Nội")).toBeNull();
  });
});

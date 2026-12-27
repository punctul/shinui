import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Dropzone } from "../index";

describe("<Dropzone /> Component", () => {
  it("renders default dropzone with instructions", () => {
    render(<Dropzone accept="image/*" />);

    expect(screen.getByText(/Drag & drop files here, or click to browse/i)).toBeDefined();
    expect(screen.getByText(/Supported: image\/\*/i)).toBeDefined();
  });

  it("handles dropped files and invokes onDrop", () => {
    const handleDrop = mock(() => {});
    const file = new File(["dummy content"], "test.png", { type: "image/png" });

    const { container } = render(<Dropzone accept="image/*" onDrop={handleDrop} />);

    const dropzone = container.querySelector(".shin-dropzone") as HTMLDivElement;

    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [file],
      },
    });

    expect(handleDrop).toHaveBeenCalledTimes(1);
    const dropCalls = handleDrop.mock.calls as unknown as Array<[File[]]>;
    const passedFiles = dropCalls[0]?.[0];
    expect(passedFiles?.[0]?.name).toBe("test.png");
  });

  it("rejects files exceeding maxSize", () => {
    const handleDrop = mock(() => {});
    const handleReject = mock(() => {});

    // File with 2000 bytes
    const largeFile = new File(["x".repeat(2000)], "large.png", {
      type: "image/png",
    });

    const { container } = render(
      <Dropzone maxSize={1000} onDrop={handleDrop} onReject={handleReject} />,
    );

    const dropzone = container.querySelector(".shin-dropzone") as HTMLDivElement;

    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [largeFile],
      },
    });

    expect(handleDrop).not.toHaveBeenCalled();
    expect(handleReject).toHaveBeenCalledTimes(1);
    const rejectCalls = handleReject.mock.calls as unknown as Array<
      [Array<{ errors: Array<{ code: string }> }>]
    >;
    const rejections = rejectCalls[0]?.[0];
    expect(rejections?.[0]?.errors[0]?.code).toBe("file-too-large");
  });

  it("rejects files not matching accept pattern", () => {
    const handleDrop = mock(() => {});
    const handleReject = mock(() => {});

    const textFile = new File(["hello world"], "notes.txt", {
      type: "text/plain",
    });

    const { container } = render(
      <Dropzone accept="image/*" onDrop={handleDrop} onReject={handleReject} />,
    );

    const dropzone = container.querySelector(".shin-dropzone") as HTMLDivElement;

    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [textFile],
      },
    });

    expect(handleDrop).not.toHaveBeenCalled();
    expect(handleReject).toHaveBeenCalledTimes(1);
    const rejectCalls = handleReject.mock.calls as unknown as Array<
      [Array<{ errors: Array<{ code: string }> }>]
    >;
    const rejections = rejectCalls[0]?.[0];
    expect(rejections?.[0]?.errors[0]?.code).toBe("file-invalid-type");
  });

  it("rejects extra files when multiple is false", () => {
    const handleDrop = mock();
    const handleReject = mock();
    const { container } = render(
      <Dropzone multiple={false} onDrop={handleDrop} onReject={handleReject} />,
    );

    const dropzone = container.querySelector(".shin-dropzone") as HTMLDivElement;
    const first = new File(["a"], "a.txt", { type: "text/plain" });
    const second = new File(["b"], "b.txt", { type: "text/plain" });

    fireEvent.drop(dropzone, { dataTransfer: { files: [first, second] } });

    const calls = handleDrop.mock.calls as unknown as Array<[File[], { type: string }]>;
    expect(calls[0]?.[0]).toEqual([first]);
    expect(calls[0]?.[1]?.type).toBe("drop");
    const rejectCalls = handleReject.mock.calls as unknown as Array<
      [Array<{ errors: Array<{ code: string }> }>]
    >;
    expect(rejectCalls[0]?.[0]?.[0]?.errors[0]?.code).toBe("too-many-files");
  });

  it("does not recursively re-trigger the file input on click", () => {
    render(<Dropzone>Drop</Dropzone>);
    const zone = screen.getByRole("button");
    // Without a guard, `input.click()` bubbles back to the zone's onClick and
    // recurses until the stack overflows.
    expect(() => fireEvent.click(zone)).not.toThrow();
  });

  it("does not open the file picker when a child control is clicked", () => {
    const { container } = render(
      <Dropzone>
        <button type="button">Remove</button>
      </Dropzone>,
    );

    const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;
    const input = container.querySelector("input[type='file']") as HTMLInputElement;
    let opened = 0;
    input.addEventListener("click", () => {
      opened += 1;
    });

    fireEvent.click(screen.getByText("Remove"));
    expect(opened).toBe(0);

    // Plain content (and the zone itself) still opens the picker.
    fireEvent.click(zone);
    expect(opened).toBe(1);
  });

  it("enforces trailing slash boundary on image/* and honors zero quotas", () => {
    const handleDrop = mock();
    const handleReject = mock();
    const { container, rerender } = render(
      <Dropzone accept="image/*" maxSize={0} onDrop={handleDrop} onReject={handleReject} />,
    );

    const dropzone = container.querySelector(".shin-dropzone") as HTMLDivElement;
    const spoofed = new File(["x"], "note.txt", { type: "imagex/png" });
    fireEvent.drop(dropzone, { dataTransfer: { files: [spoofed] } });

    const calls = handleReject.mock.calls as unknown as Array<
      [Array<{ errors: Array<{ code: string }> }>]
    >;
    const codes = calls[0]?.[0]?.[0]?.errors.map((e) => e.code) ?? [];
    expect(codes).toContain("file-invalid-type");
    expect(codes).toContain("file-too-large");

    const zeroCapDrop = mock();
    const zeroCapReject = mock();
    rerender(<Dropzone maxFiles={0} onDrop={zeroCapDrop} onReject={zeroCapReject} />);
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [new File(["a"], "a.png", { type: "image/png" })] },
    });
    expect(zeroCapDrop).not.toHaveBeenCalled();
    expect(zeroCapReject).toHaveBeenCalledTimes(1);
  });

  it("supports drop-only mode without button semantics or a file input", () => {
    const { container } = render(<Dropzone clickToBrowse={false} />);
    const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;

    expect(zone.getAttribute("role")).toBeNull();
    expect(zone.getAttribute("tabindex")).toBeNull();
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByText("Drag & drop files here")).toBeDefined();
    expect(() => fireEvent.keyDown(zone, { key: "Enter" })).not.toThrow();
  });

  it("submits dropped files through the hidden input when name is set in drop-only mode", () => {
    const globalWithDataTransfer = globalThis as { DataTransfer?: typeof DataTransfer };
    const originalDataTransfer = globalWithDataTransfer.DataTransfer;
    globalWithDataTransfer.DataTransfer = (
      window as unknown as { DataTransfer: typeof DataTransfer }
    ).DataTransfer;
    try {
      const { container } = render(<Dropzone clickToBrowse={false} name="uploads" />);
      const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;
      const input = container.querySelector<HTMLInputElement>('input[type="file"][name="uploads"]');
      expect(zone.getAttribute("role")).toBeNull();
      expect(input).not.toBeNull();

      const WindowFile = (window as unknown as { File: typeof File }).File;
      const file = new WindowFile(["data"], "report.pdf", { type: "application/pdf" });
      fireEvent.drop(zone, { dataTransfer: { files: [file] } });
      expect(input?.files?.length).toBe(1);
      expect(input?.files?.[0]?.name).toBe("report.pdf");
    } finally {
      if (originalDataTransfer === undefined) {
        delete globalWithDataTransfer.DataTransfer;
      } else {
        globalWithDataTransfer.DataTransfer = originalDataTransfer;
      }
    }
  });

  it("passes the drop event to onDrop so callers can read pointer coordinates", () => {
    const handleDrop = mock();
    const file = new File(["dummy"], "test.png", { type: "image/png" });
    const { container } = render(<Dropzone accept="image/*" onDrop={handleDrop} />);

    fireEvent.drop(container.querySelector(".shin-dropzone") as HTMLDivElement, {
      dataTransfer: { files: [file] },
    });

    const calls = handleDrop.mock.calls as unknown as Array<[File[], { type: string }]>;
    expect(calls[0]?.[1]?.type).toBe("drop");
  });

  it("translates labels and rejection messages", () => {
    const handleReject = mock();
    const { container } = render(
      <Dropzone
        accept="image/*"
        labels={{
          supported: (accept) => `Hỗ trợ: ${accept}`,
          invalidType: (file) => `Sai định dạng: ${file.name}`,
        }}
        onReject={handleReject}
      />,
    );

    expect(screen.getByText("Hỗ trợ: image/*")).toBeDefined();
    fireEvent.drop(container.querySelector(".shin-dropzone") as HTMLDivElement, {
      dataTransfer: { files: [new File(["x"], "notes.txt", { type: "text/plain" })] },
    });
    expect(screen.getByText("Sai định dạng: notes.txt")).toBeDefined();
  });

  it("tracks nested dragenter/dragleave depth without clearing active state prematurely", () => {
    const { container } = render(<Dropzone />);
    const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;

    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(zone);
    expect(zone.getAttribute("data-state")).toBe("active");
    fireEvent.dragLeave(zone);
    expect(zone.getAttribute("data-state")).toBe("active");
    fireEvent.dragLeave(zone);
    expect(zone.getAttribute("data-state")).toBeNull();
  });

  it("accepts any file with accept='*/*' and ignores non-finite maxFiles", () => {
    const handleDrop = mock();
    const { container } = render(
      <Dropzone accept="*/*" maxFiles={Number.NaN} onDrop={handleDrop} />,
    );
    const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;
    const files = [
      new File(["a"], "doc.pdf", { type: "application/pdf" }),
      new File(["b"], "pic.png", { type: "image/png" }),
    ];

    fireEvent.drop(zone, { dataTransfer: { files } });
    expect(handleDrop).toHaveBeenCalledTimes(1);
    const accepted = (handleDrop.mock.calls[0] as unknown as [File[]])[0];
    expect(accepted).toHaveLength(2);
  });

  it("clears the native input when partial rejection fails to sync DataTransfer", () => {
    const globalWithDT = globalThis as { DataTransfer?: typeof DataTransfer };
    const origDT = globalWithDT.DataTransfer;
    globalWithDT.DataTransfer = class {
      constructor() {
        throw new Error("blocked");
      }
    } as unknown as typeof DataTransfer;

    try {
      const { container } = render(<Dropzone accept="image/*" name="files" />);
      const input = container.querySelector<HTMLInputElement>('input[type="file"][name="files"]')!;
      const zone = container.querySelector(".shin-dropzone") as HTMLDivElement;
      const good = new File(["img"], "ok.png", { type: "image/png" });
      const bad = new File(["txt"], "no.txt", { type: "text/plain" });

      fireEvent.drop(zone, { dataTransfer: { files: [good, bad] } });
      expect(input.value).toBe("");
    } finally {
      if (origDT === undefined) delete globalWithDT.DataTransfer;
      else globalWithDT.DataTransfer = origDT;
    }
  });
});

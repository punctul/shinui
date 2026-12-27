import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { useFormReset } from "../use-form-reset";

function ResetHarness({ onReset, enabled = true }: { onReset: () => void; enabled?: boolean }) {
  const ref = useRef<HTMLInputElement | null>(null);
  useFormReset(ref, onReset, enabled);
  return (
    <form>
      <input ref={ref} defaultValue="a" />
      <button type="reset">Reset</button>
    </form>
  );
}

function LateTargetHarness({ show, onReset }: { show: boolean; onReset: () => void }) {
  const ref = useRef<HTMLInputElement | null>(null);
  useFormReset(ref, onReset);
  return (
    <form>
      {show ? <input ref={ref} defaultValue="a" /> : null}
      <button type="reset">Reset</button>
    </form>
  );
}

describe("useFormReset", () => {
  it("invokes the callback when the owning form resets", () => {
    const onReset = mock();
    const { container } = render(<ResetHarness onReset={onReset} />);
    fireEvent.reset(container.querySelector("form")!);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("does not invoke the callback when disabled", () => {
    const onReset = mock();
    const { container } = render(<ResetHarness onReset={onReset} enabled={false} />);
    fireEvent.reset(container.querySelector("form")!);
    expect(onReset).not.toHaveBeenCalled();
  });

  it("binds when the ref target mounts after the effect ran", () => {
    const onReset = mock();
    const { container, rerender } = render(<LateTargetHarness show={false} onReset={onReset} />);

    rerender(<LateTargetHarness show={true} onReset={onReset} />);
    fireEvent.reset(container.querySelector("form")!);

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("does not rebind the form reset listener on unrelated rerenders", () => {
    const onReset = mock();
    const { container, rerender } = render(<ResetHarness onReset={onReset} />);
    const form = container.querySelector("form")!;

    let addCalls = 0;
    let removeCalls = 0;
    const origAdd = form.addEventListener.bind(form);
    const origRemove = form.removeEventListener.bind(form);
    form.addEventListener = (...args: Parameters<HTMLFormElement["addEventListener"]>) => {
      if (args[0] === "reset") addCalls += 1;
      return origAdd(...args);
    };
    form.removeEventListener = (...args: Parameters<HTMLFormElement["removeEventListener"]>) => {
      if (args[0] === "reset") removeCalls += 1;
      return origRemove(...args);
    };

    rerender(<ResetHarness onReset={() => onReset()} />);
    rerender(<ResetHarness onReset={() => onReset()} />);
    expect(addCalls).toBe(0);
    expect(removeCalls).toBe(0);
  });

  it("rebinds when the owning form attribute changes dynamically", () => {
    const onReset = mock();
    function ReassignHarness({ formId }: { formId: string }) {
      const ref = useRef<HTMLInputElement | null>(null);
      useFormReset(ref, onReset);
      return (
        <div>
          <form id="form-a" />
          <form id="form-b" />
          <input ref={ref} form={formId} defaultValue="a" />
        </div>
      );
    }

    const { container, rerender } = render(<ReassignHarness formId="form-a" />);
    const formA = container.querySelector("#form-a")!;
    const formB = container.querySelector("#form-b")!;

    rerender(<ReassignHarness formId="form-b" />);
    fireEvent.reset(formA);
    expect(onReset).toHaveBeenCalledTimes(0);

    fireEvent.reset(formB);
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});

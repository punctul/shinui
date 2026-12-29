import { describe, expect, mock, test } from "bun:test";
import { useForm } from "@punctul/primitives/form";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useActionState } from "react";
import { Form } from "..";

const value = (data: unknown, name: string) => (data as FormData).get(name);

describe("Form submit button and actions", () => {
  test("runs the pressed button's formAction instead of the form action", async () => {
    const save = mock();
    const remove = mock();
    render(
      <Form action={save}>
        <input name="x" defaultValue="1" />
        <button type="submit" formAction={remove}>
          delete
        </button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("delete")));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
  });

  test("keeps the pressed button's name and value", async () => {
    const save = mock();
    render(
      <Form action={save}>
        <button type="submit" name="intent" value="publish">
          publish
        </button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("publish")));
    expect(value(save.mock.calls[0]?.[0], "intent")).toBe("publish");
  });

  test("hands onSubmit the FormData after async schema validation", async () => {
    const onSubmit = mock();
    render(
      <Form schema={async () => ({})} onSubmit={onSubmit}>
        <input name="x" defaultValue="7" />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(value(onSubmit.mock.calls[0]?.[1], "x")).toBe("7");
  });

  test("reports useActionState isPending while the action runs", async () => {
    let finish = () => {};
    function Demo() {
      const [, run, pending] = useActionState(
        () => new Promise<number>((resolve) => (finish = () => resolve(1))),
        0,
      );
      return (
        <Form action={run}>
          <button type="submit">go</button>
          <output>{String(pending)}</output>
        </Form>
      );
    }
    render(<Demo />);
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(screen.getByRole("status").textContent).toBe("true");
    await act(async () => finish());
    expect(screen.getByRole("status").textContent).toBe("false");
  });

  test("lets a string formAction bypass the form's function action", async () => {
    const save = mock();
    const requestSubmitSpy = mock();
    render(
      <Form action={save}>
        <button type="submit" formAction="/export">
          export
        </button>
      </Form>,
    );
    const form = document.querySelector("form")!;
    form.requestSubmit = requestSubmitSpy;
    await act(async () => fireEvent.click(screen.getByText("export")));
    expect(save).not.toHaveBeenCalled();
    expect(requestSubmitSpy).toHaveBeenCalledTimes(1);
    expect(requestSubmitSpy.mock.calls[0]?.[0]).toBe(screen.getByText("export"));
  });

  test("blocks a native-action submit while an async action is in flight", async () => {
    let finish = () => {};
    const draft = () => new Promise<void>((resolve) => (finish = resolve));
    render(
      <Form action="/checkout">
        <button type="submit" formAction={draft}>
          draft
        </button>
        <button type="submit">checkout</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("draft")));
    const checkout = screen.getByText("checkout");
    const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
    Object.defineProperty(submitEvent, "submitter", { value: checkout });
    await act(async () => document.querySelector("form")!.dispatchEvent(submitEvent));
    expect(submitEvent.defaultPrevented).toBe(true);
    await act(async () => finish());
  });

  test("honors formNoValidate on a submitter button", async () => {
    const remove = mock();
    render(
      <Form action={mock()}>
        <input name="title" required />
        <button type="submit" formAction={remove} formNoValidate>
          delete
        </button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("delete")));
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test("resubmits natively with the pressed submitter after async schema validation", async () => {
    const requestSubmitSpy = mock();
    render(
      <Form action="/save" schema={async () => ({})}>
        <input name="title" defaultValue="Hello" />
        <button type="submit" name="intent" value="publish">
          publish
        </button>
      </Form>,
    );
    const form = document.querySelector("form")!;
    form.requestSubmit = requestSubmitSpy;
    const button = screen.getByText("publish");
    await act(async () => fireEvent.click(button));
    await waitFor(() => expect(requestSubmitSpy).toHaveBeenCalledTimes(1));
    expect(requestSubmitSpy.mock.calls[0]?.[0]).toBe(button);
  });

  test("resubmits natively when form={formInstance} has a string action or formAction", async () => {
    function Demo({ valid }: { valid: boolean }) {
      const formInstance = useForm({
        schema: () => (valid ? {} : { title: "Required" }),
      });
      return (
        <Form form={formInstance} action="/api/save">
          <input name="title" defaultValue="Hello" />
          <button type="submit">save</button>
          <button type="submit" formAction="/api/alt">
            alt
          </button>
        </Form>
      );
    }

    const { rerender } = render(<Demo valid={false} />);
    const form = document.querySelector("form")!;
    // A click itself goes through requestSubmit, so the Form's resubmit is the second call.
    const requestSubmit = form.requestSubmit.bind(form);
    const requestSubmitSpy = mock((button?: HTMLElement | null) => requestSubmit(button));
    form.requestSubmit = requestSubmitSpy;
    await act(async () => fireEvent.click(screen.getByText("save")));
    expect(requestSubmitSpy).toHaveBeenCalledTimes(1);
    requestSubmitSpy.mockClear();

    rerender(<Demo valid />);
    await act(async () => fireEvent.click(screen.getByText("alt")));
    await waitFor(() => expect(requestSubmitSpy).toHaveBeenCalledTimes(2));
    expect(requestSubmitSpy.mock.calls[1]?.[0]).toBe(screen.getByText("alt"));
  });
});

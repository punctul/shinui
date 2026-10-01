import { describe, expect, test } from "bun:test";
import { getFocusableElements } from "../focus";

function appendContainer(html: string): HTMLElement {
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.appendChild(container);
  return container;
}

describe("getFocusableElements", () => {
  test("returns focusable descendants in DOM order", () => {
    const container = appendContainer(`
      <a href="#">link</a>
      <input />
      <button>one</button>
      <textarea></textarea>
      <select><option value="1">1</option></select>
      <div tabindex="0">tabbable</div>
    `);

    const focusables = getFocusableElements(container);
    expect(focusables.map((el) => el.tagName)).toEqual([
      "A",
      "INPUT",
      "BUTTON",
      "TEXTAREA",
      "SELECT",
      "DIV",
    ]);

    container.remove();
  });

  test("skips disabled controls and negative tabindex", () => {
    const container = appendContainer(`
      <button disabled>disabled</button>
      <input disabled />
      <button tabindex="-1">hidden</button>
      <a href="#" tabindex="-1">hidden link</a>
      <button>enabled</button>
    `);

    const focusables = getFocusableElements(container);
    expect(focusables.map((el) => el.textContent)).toEqual(["enabled"]);

    container.remove();
  });

  test("returns an empty list for a container without focusable descendants", () => {
    const container = appendContainer("<p>just text</p>");
    expect(getFocusableElements(container)).toEqual([]);
    container.remove();
  });
});

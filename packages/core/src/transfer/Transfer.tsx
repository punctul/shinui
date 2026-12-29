"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useControllableState } from "@punctul/primitives/state";
import { getNodeText } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { normalizeSearchText } from "@punctul/shared/text";
import { useMemo, useRef, useState } from "react";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { Input } from "../input/Input";
import type { TransferItem, TransferProps } from "./types";

const EMPTY_VALUES: readonly string[] = [];

function toggleKey(
  checked: ReadonlySet<string>,
  key: string,
  nextChecked: boolean,
): ReadonlySet<string> {
  const updated = new Set(checked);
  if (nextChecked) updated.add(key);
  else updated.delete(key);
  return updated;
}

function matchesQuery(item: TransferItem, query: string): boolean {
  const normalized = normalizeSearchText(query.trim());
  if (!normalized) return true;
  return [getNodeText(item.label), item.value].some((text) =>
    normalizeSearchText(text).includes(normalized),
  );
}

/**
 * ShinUI Transfer.
 * Dual-panel list that moves checked items between available and selected sets.
 */
export function Transfer({
  data,
  renderItem,
  titleAs: Title = "h3",
  value: valueProp,
  defaultValue,
  onValueChange,
  titles = ["Available", "Selected"],
  name,
  searchable = false,
  searchPlaceholder = "Filter items...",
  "aria-invalid": ariaInvalid,
  disabled = false,
  density,
  className,
  ariaLabel = "Transfer",
  moveRightLabel = "Move selected right",
  moveLeftLabel = "Move selected left",
  selectAllLabel = (title) => `Select all ${title}`,
  filterLabel = (title) => `Filter ${title}`,
  emptyLeftLabel = "No items available",
  emptyRightLabel = "No items selected",
}: TransferProps) {
  const leftTitle = getNodeText(titles[0]) || "available";
  const rightTitle = getNodeText(titles[1]) || "selected";
  const isControlled = valueProp !== undefined;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";
  const [value, setValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue: defaultValue ?? EMPTY_VALUES,
    onChange: onValueChange ? (next) => onValueChange([...next]) : undefined,
  });

  const fieldsetRef = useRef<HTMLFieldSetElement | null>(null);
  const moveRightBtnRef = useRef<HTMLButtonElement | null>(null);
  const moveLeftBtnRef = useRef<HTMLButtonElement | null>(null);
  const leftListRef = useRef<HTMLUListElement | null>(null);
  const rightListRef = useRef<HTMLUListElement | null>(null);

  useFormReset(
    fieldsetRef,
    () => {
      if (!isControlled) {
        setValue(defaultValue ?? EMPTY_VALUES);
        setLeftChecked(new Set<string>());
        setRightChecked(new Set<string>());
        setLeftQuery("");
        setRightQuery("");
        setStatusMessage("");
      }
    },
    !isControlled,
  );

  const [leftChecked, setLeftChecked] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [rightChecked, setRightChecked] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [leftQuery, setLeftQuery] = useState("");
  const [rightQuery, setRightQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [statusNonce, setStatusNonce] = useState(0);

  const announceStatus = (message: string) => {
    setStatusMessage(message);
    setStatusNonce((nonce) => nonce + 1);
  };

  const { rightValueSet, preservedValues, leftItems, rightItems } = useMemo(() => {
    const rightSet = new Set(value);
    const known = new Set(data.map((item) => item.value));
    // Keep stale/unknown ids so moving items cannot silently drop form state.
    return {
      rightValueSet: rightSet,
      preservedValues: value.filter((item) => !known.has(item)),
      leftItems: data.filter((item) => !rightSet.has(item.value)),
      rightItems: data.filter((item) => rightSet.has(item.value)),
    };
  }, [data, value]);

  const visibleLeftItems = useMemo(
    () => (searchable ? leftItems.filter((item) => matchesQuery(item, leftQuery)) : leftItems),
    [leftItems, leftQuery, searchable],
  );
  const visibleRightItems = useMemo(
    () => (searchable ? rightItems.filter((item) => matchesQuery(item, rightQuery)) : rightItems),
    [rightItems, rightQuery, searchable],
  );
  const leftMovable = visibleLeftItems.filter(
    (item) => !item.disabled && leftChecked.has(item.value),
  );
  const rightMovable = visibleRightItems.filter(
    (item) => !item.disabled && rightChecked.has(item.value),
  );

  const leftSelectable = visibleLeftItems.filter((item) => !item.disabled);
  const rightSelectable = visibleRightItems.filter((item) => !item.disabled);
  const leftSelectedCount = leftSelectable.filter((item) => leftChecked.has(item.value)).length;
  const rightSelectedCount = rightSelectable.filter((item) => rightChecked.has(item.value)).length;

  const restoreFocusAfterMove = (direction: "right" | "left") => {
    requestAnimationFrame(() => {
      const targetBtn = direction === "right" ? moveLeftBtnRef.current : moveRightBtnRef.current;
      if (targetBtn && !targetBtn.disabled) {
        targetBtn.focus();
        return;
      }
      const targetList = direction === "right" ? rightListRef.current : leftListRef.current;
      const firstInput = targetList?.querySelector<HTMLElement>(
        "input:not(:disabled), button:not(:disabled)",
      );
      firstInput?.focus();
    });
  };

  const moveRight = () => {
    if (leftMovable.length === 0) return;
    const moving = new Set(leftMovable.map((item) => item.value));
    const next = [
      ...data
        .filter((item) => rightValueSet.has(item.value) || moving.has(item.value))
        .map((item) => item.value),
      ...preservedValues,
    ];
    setValue(next);
    setLeftChecked((prev) => {
      const updated = new Set(prev);
      for (const id of moving) updated.delete(id);
      return updated;
    });
    announceStatus(
      `Moved ${leftMovable.length} ${leftMovable.length === 1 ? "item" : "items"} to selected.`,
    );
    restoreFocusAfterMove("right");
  };

  const moveLeft = () => {
    if (rightMovable.length === 0) return;
    const moving = new Set(rightMovable.map((item) => item.value));
    const next = [
      ...data
        .filter((item) => rightValueSet.has(item.value) && !moving.has(item.value))
        .map((item) => item.value),
      ...preservedValues,
    ];
    setValue(next);
    setRightChecked((prev) => {
      const updated = new Set(prev);
      for (const id of moving) updated.delete(id);
      return updated;
    });
    announceStatus(
      `Moved ${rightMovable.length} ${rightMovable.length === 1 ? "item" : "items"} to available.`,
    );
    restoreFocusAfterMove("left");
  };

  const toggleAll = (
    items: readonly TransferItem[],
    checked: boolean,
    setter: (updater: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void,
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      for (const item of items) {
        if (item.disabled) continue;
        if (checked) next.add(item.value);
        else next.delete(item.value);
      }
      return next;
    });
  };

  return (
    <fieldset
      ref={fieldsetRef}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      className={cn("shin-transfer", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      <div className="shin-transfer-panel">
        <div className="shin-transfer-header">
          <div className="shin-transfer-header-main">
            <Checkbox
              density={density}
              disabled={disabled || leftSelectable.length === 0}
              checked={leftSelectable.length > 0 && leftSelectedCount === leftSelectable.length}
              indeterminate={leftSelectedCount > 0 && leftSelectedCount < leftSelectable.length}
              aria-label={selectAllLabel(leftTitle)}
              onCheckedChange={(checked) => toggleAll(leftSelectable, checked, setLeftChecked)}
            />
            <Title className="shin-transfer-title">{titles[0]}</Title>
          </div>
          <span className="shin-transfer-count">{visibleLeftItems.length}</span>
        </div>
        {searchable && (
          <Input
            density={density}
            type="search"
            value={leftQuery}
            disabled={disabled}
            placeholder={searchPlaceholder}
            aria-label={filterLabel(leftTitle)}
            onChange={(event) => setLeftQuery(event.target.value)}
          />
        )}
        <ul ref={leftListRef} role="list" className="shin-transfer-list">
          {visibleLeftItems.map((item) => {
            const checked = leftChecked.has(item.value);
            const onCheckedChange = (next: boolean) =>
              setLeftChecked((previous) => toggleKey(previous, item.value, next));
            return (
              <li key={item.value} className="shin-transfer-item">
                {renderItem ? (
                  renderItem(item, {
                    checked,
                    side: "available",
                    disabled: disabled || Boolean(item.disabled),
                    density,
                    onCheckedChange,
                  })
                ) : (
                  <Checkbox
                    label={item.label}
                    density={density}
                    disabled={disabled || Boolean(item.disabled)}
                    checked={checked}
                    onCheckedChange={onCheckedChange}
                  />
                )}
              </li>
            );
          })}
          {visibleLeftItems.length === 0 && (
            <li className="shin-transfer-empty">{emptyLeftLabel}</li>
          )}
        </ul>
      </div>

      <div className="shin-transfer-actions">
        <Button
          ref={moveRightBtnRef}
          type="button"
          variant="outline"
          density={density}
          disabled={disabled || leftMovable.length === 0}
          aria-label={moveRightLabel}
          onClick={moveRight}
        >
          <svg
            className="shin-transfer-arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button>
        <Button
          ref={moveLeftBtnRef}
          type="button"
          variant="outline"
          density={density}
          disabled={disabled || rightMovable.length === 0}
          aria-label={moveLeftLabel}
          onClick={moveLeft}
        >
          <svg
            className="shin-transfer-arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Button>
      </div>

      <div className="shin-transfer-panel">
        <div className="shin-transfer-header">
          <div className="shin-transfer-header-main">
            <Checkbox
              density={density}
              disabled={disabled || rightSelectable.length === 0}
              checked={rightSelectable.length > 0 && rightSelectedCount === rightSelectable.length}
              indeterminate={rightSelectedCount > 0 && rightSelectedCount < rightSelectable.length}
              aria-label={selectAllLabel(rightTitle)}
              onCheckedChange={(checked) => toggleAll(rightSelectable, checked, setRightChecked)}
            />
            <Title className="shin-transfer-title">{titles[1]}</Title>
          </div>
          <span className="shin-transfer-count">{visibleRightItems.length}</span>
        </div>
        {searchable && (
          <Input
            density={density}
            type="search"
            value={rightQuery}
            disabled={disabled}
            placeholder={searchPlaceholder}
            aria-label={filterLabel(rightTitle)}
            onChange={(event) => setRightQuery(event.target.value)}
          />
        )}
        <ul ref={rightListRef} role="list" className="shin-transfer-list">
          {visibleRightItems.map((item) => {
            const checked = rightChecked.has(item.value);
            const onCheckedChange = (next: boolean) =>
              setRightChecked((previous) => toggleKey(previous, item.value, next));
            return (
              <li key={item.value} className="shin-transfer-item">
                {renderItem ? (
                  renderItem(item, {
                    checked,
                    side: "selected",
                    disabled: disabled || Boolean(item.disabled),
                    density,
                    onCheckedChange,
                  })
                ) : (
                  <Checkbox
                    label={item.label}
                    density={density}
                    disabled={disabled || Boolean(item.disabled)}
                    checked={checked}
                    onCheckedChange={onCheckedChange}
                  />
                )}
              </li>
            );
          })}
          {visibleRightItems.length === 0 && (
            <li className="shin-transfer-empty">{emptyRightLabel}</li>
          )}
        </ul>
      </div>

      {name &&
        value.map((entry) => (
          <input
            key={entry}
            type="hidden"
            name={name}
            value={entry}
            data-shin-value-type="array"
            disabled={disabled || undefined}
          />
        ))}

      <span className="shin-sr-text" aria-live="polite" role="status">
        <span key={statusNonce}>{statusMessage}</span>
      </span>
    </fieldset>
  );
}

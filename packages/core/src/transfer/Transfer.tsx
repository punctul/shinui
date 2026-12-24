"use client";

import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { useState } from "react";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import type { TransferProps } from "./types";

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

/**
 * ShinUI Transfer.
 * Dual-panel list that moves checked items between available and selected sets.
 */
export function Transfer({
  data,
  value: valueProp,
  defaultValue,
  onValueChange,
  titles = ["Available", "Selected"],
  disabled = false,
  density = "default",
  className,
  ariaLabel = "Transfer",
  moveRightLabel = "Move selected right",
  moveLeftLabel = "Move selected left",
  emptyLeftLabel = "No items available",
  emptyRightLabel = "No items selected",
}: TransferProps) {
  const [value, setValue] = useControllableState<string[]>({
    value: valueProp !== undefined ? [...valueProp] : undefined,
    defaultValue: defaultValue !== undefined ? [...defaultValue] : [],
    onChange: onValueChange,
  });

  const [leftChecked, setLeftChecked] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [rightChecked, setRightChecked] = useState<ReadonlySet<string>>(() => new Set<string>());

  const rightValueSet = new Set(value);
  const knownValues = new Set(data.map((item) => item.value));
  // Keep stale/unknown ids so moving items cannot silently drop form state.
  const preservedValues = value.filter((item) => !knownValues.has(item));
  const leftItems = data.filter((item) => !rightValueSet.has(item.value));
  const rightItems = data.filter((item) => rightValueSet.has(item.value));
  const leftMovable = leftItems.filter((item) => !item.disabled && leftChecked.has(item.value));
  const rightMovable = rightItems.filter((item) => !item.disabled && rightChecked.has(item.value));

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
    setLeftChecked(new Set<string>());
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
    setRightChecked(new Set<string>());
  };

  return (
    <fieldset
      aria-label={ariaLabel}
      className={cn("shin-transfer", className)}
      data-density={density}
    >
      <div className="shin-transfer-panel">
        <div className="shin-transfer-header">
          <h3 className="shin-transfer-title">{titles[0]}</h3>
          <span className="shin-transfer-count">{leftItems.length}</span>
        </div>
        <ul role="list" className="shin-transfer-list">
          {leftItems.map((item) => (
            <li key={item.value} className="shin-transfer-item">
              <Checkbox
                label={item.label}
                density={density}
                disabled={disabled || Boolean(item.disabled)}
                checked={leftChecked.has(item.value)}
                onCheckedChange={(checked) =>
                  setLeftChecked((previous) => toggleKey(previous, item.value, checked))
                }
              />
            </li>
          ))}
          {leftItems.length === 0 && <li className="shin-transfer-empty">{emptyLeftLabel}</li>}
        </ul>
      </div>

      <div className="shin-transfer-actions">
        <Button
          type="button"
          variant="outline"
          density={density}
          disabled={disabled || leftMovable.length === 0}
          aria-label={moveRightLabel}
          onClick={moveRight}
        >
          {"\u2192"}
        </Button>
        <Button
          type="button"
          variant="outline"
          density={density}
          disabled={disabled || rightMovable.length === 0}
          aria-label={moveLeftLabel}
          onClick={moveLeft}
        >
          {"\u2190"}
        </Button>
      </div>

      <div className="shin-transfer-panel">
        <div className="shin-transfer-header">
          <h3 className="shin-transfer-title">{titles[1]}</h3>
          <span className="shin-transfer-count">{rightItems.length}</span>
        </div>
        <ul role="list" className="shin-transfer-list">
          {rightItems.map((item) => (
            <li key={item.value} className="shin-transfer-item">
              <Checkbox
                label={item.label}
                density={density}
                disabled={disabled || Boolean(item.disabled)}
                checked={rightChecked.has(item.value)}
                onCheckedChange={(checked) =>
                  setRightChecked((previous) => toggleKey(previous, item.value, checked))
                }
              />
            </li>
          ))}
          {rightItems.length === 0 && <li className="shin-transfer-empty">{emptyRightLabel}</li>}
        </ul>
      </div>
    </fieldset>
  );
}

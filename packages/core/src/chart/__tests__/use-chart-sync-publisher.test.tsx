import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import {
  type UseChartSyncPublisherOptions,
  useChartSyncPublisher,
} from "../hooks/use-chart-sync-publisher";
import { getSyncPosition } from "../utils/chart-sync";

function PublisherHarness(options: UseChartSyncPublisherOptions) {
  useChartSyncPublisher(options);
  return null;
}

describe("useChartSyncPublisher", () => {
  test("publishes a normalized hover position under the chart owner", () => {
    render(<PublisherHarness syncId="pub-a" ownerId="owner-a" hoverIndex={2} pointCount={5} />);
    expect(getSyncPosition("pub-a")).toEqual({
      owner: "owner-a",
      position: 0.5,
    });
  });

  test("single-point charts publish position 0 while hovering", () => {
    render(<PublisherHarness syncId="pub-b" ownerId="owner-b" hoverIndex={0} pointCount={1} />);
    expect(getSyncPosition("pub-b")).toEqual({ owner: "owner-b", position: 0 });
  });

  test("publishes null and clears the position when the hover ends", () => {
    const { rerender } = render(
      <PublisherHarness syncId="pub-c" ownerId="owner-c" hoverIndex={1} pointCount={4} />,
    );
    expect(getSyncPosition("pub-c")).toEqual({
      owner: "owner-c",
      position: 1 / 3,
    });

    rerender(
      <PublisherHarness syncId="pub-c" ownerId="owner-c" hoverIndex={null} pointCount={4} />,
    );
    expect(getSyncPosition("pub-c")).toBe(null);
  });

  test("clears the published position on unmount", () => {
    const { unmount } = render(
      <PublisherHarness syncId="pub-d" ownerId="owner-d" hoverIndex={0} pointCount={2} />,
    );
    expect(getSyncPosition("pub-d")).not.toBe(null);

    unmount();
    expect(getSyncPosition("pub-d")).toBe(null);
  });

  test("unmounting a non-owner chart leaves the owner's position intact", () => {
    const owner = render(
      <PublisherHarness syncId="pub-e" ownerId="owner-e" hoverIndex={2} pointCount={4} />,
    );
    const peer = render(
      <PublisherHarness syncId="pub-e" ownerId="peer-e" hoverIndex={null} pointCount={4} />,
    );

    peer.unmount();
    expect(getSyncPosition("pub-e")).toEqual({
      owner: "owner-e",
      position: 2 / 3,
    });

    owner.unmount();
    expect(getSyncPosition("pub-e")).toBe(null);
  });

  test("does not publish without a syncId", () => {
    render(<PublisherHarness syncId={undefined} ownerId="owner-f" hoverIndex={1} pointCount={3} />);
    expect(getSyncPosition("pub-f")).toBe(null);
  });
});

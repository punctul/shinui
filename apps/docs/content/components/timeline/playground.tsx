"use client";

import { Timeline, TimelineItem } from "@punctul/core/timeline";
import { Heading, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { AlertTriangle, Check, Circle, Clock, Info, X } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

type TimelineStatus = "default" | "success" | "warning" | "danger" | "info" | "pending";

interface TimelinePlaygroundProps {
  density: "compact" | "default" | "ultra";
  status: TimelineStatus;
  showTime: boolean;
  showIcon: boolean;
  customHeader: boolean;
}

const STATUS_ICON = {
  default: Circle,
  success: Check,
  warning: AlertTriangle,
  danger: X,
  info: Info,
  pending: Clock,
} as const;

export const Playground = definePlayground<TimelinePlaygroundProps>({
  component: "Timeline",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "compact",
    },
    status: {
      options: ["default", "success", "warning", "danger", "info", "pending"],
      default: "success",
      demo: true,
      description: "Status of the highlighted event",
    },
    showTime: {
      default: true,
      description: "Show the timestamp opposite each title",
    },
    showIcon: {
      default: true,
      description: "Replace default dots with status icons",
    },
    customHeader: {
      demo: true,
      default: false,
      description: "Replace the first item's title/time header through headerSlot",
    },
  },
  snippet: (values) => {
    const time = values.showTime ? ' time="09:24"' : "";
    const icon = values.showIcon ? "\n  icon={<Check size={14} />}" : "";
    const firstHeader = values.customHeader
      ? `\n  headerSlot={\n    <div className="shin-timeline-header">\n      <span className="shin-timeline-title">Payment captured</span>${
          values.showTime ? '\n      <span className="shin-timeline-time">09:24</span>' : ""
        }\n    </div>\n  }`
      : `${time} title="Payment captured"`;
    return `<Timeline density="${values.density}">
  <TimelineItem${firstHeader} status="${values.status}"${icon}>
    Payment confirmed and the receipt was emailed.
  </TimelineItem>
  <TimelineItem title="Packing started" time="10:02" status="info">
    The warehouse team is preparing the shipment.
  </TimelineItem>
  <TimelineItem title="Awaiting courier" time="12:10" status="pending">
    A pickup window will be assigned automatically.
  </TimelineItem>
</Timeline>`;
  },
  render: (values) => {
    const StatusIcon = STATUS_ICON[values.status];
    const time = values.showTime ? "09:24" : undefined;

    return (
      <>
        <div>
          <Heading level={4} size="h5">
            Order activity
          </Heading>
          <Text variant="muted">
            Status markers and timestamps stay readable in all three density scales.
          </Text>
        </div>

        <Timeline density={values.density}>
          <TimelineItem
            {...(values.customHeader
              ? {
                  headerSlot: (
                    <div className="shin-timeline-header">
                      <span className="shin-timeline-title">Payment captured</span>
                      {time !== undefined && <span className="shin-timeline-time">{time}</span>}
                    </div>
                  ),
                }
              : { title: "Payment captured", time })}
            status={values.status}
            icon={values.showIcon ? <StatusIcon size={ICONS.sm} /> : undefined}
          >
            Payment confirmed and the receipt was emailed.
          </TimelineItem>
          <TimelineItem
            title="Packing started"
            time={values.showTime ? "10:02" : undefined}
            status="info"
            icon={values.showIcon ? <Info size={ICONS.sm} /> : undefined}
          >
            The warehouse team is preparing the shipment.
          </TimelineItem>
          <TimelineItem
            title="Awaiting courier"
            time={values.showTime ? "12:10" : undefined}
            status="pending"
            icon={values.showIcon ? <Clock size={ICONS.sm} /> : undefined}
          >
            A pickup window will be assigned automatically.
          </TimelineItem>
        </Timeline>
      </>
    );
  },
});

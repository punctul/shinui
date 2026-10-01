import { Blockquote } from "./Blockquote";
import { Heading } from "./Heading";
import { InlineCode } from "./InlineCode";
import { Prose } from "./Prose";
import { Text } from "./Text";
import type { HeadingProps, TextProps } from "./types";

/**
 * Compound Typography Namespace (Hybrid API).
 * Enables convenient <Typography.H1> and <Typography.Lead> usage patterns.
 */
export const Typography = {
  Heading,
  H1: (props: Omit<HeadingProps, "level">) => <Heading level={1} {...props} />,
  H2: (props: Omit<HeadingProps, "level">) => <Heading level={2} {...props} />,
  H3: (props: Omit<HeadingProps, "level">) => <Heading level={3} {...props} />,
  H4: (props: Omit<HeadingProps, "level">) => <Heading level={4} {...props} />,
  H5: (props: Omit<HeadingProps, "level">) => <Heading level={5} {...props} />,
  H6: (props: Omit<HeadingProps, "level">) => <Heading level={6} {...props} />,
  Text,
  Lead: (props: Omit<TextProps, "variant">) => <Text variant="lead" {...props} />,
  Muted: (props: Omit<TextProps, "variant">) => <Text variant="muted" {...props} />,
  Small: (props: Omit<TextProps, "variant">) => <Text variant="small" {...props} />,
  Blockquote,
  Code: InlineCode,
  InlineCode,
  Prose,
};

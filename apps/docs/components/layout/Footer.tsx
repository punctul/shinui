import { Badge } from "@punctul/core/badge";
import { List, ListItem } from "@punctul/core/list";
import { Nav, NavLink, NavSection } from "@punctul/core/nav";
import { Separator } from "@punctul/core/separator";
import { Heading, Text } from "@punctul/core/typography";
import { FOOTER_GROUPS } from "@/content/nav";
import { GITHUB_URL, SHINUI_VERSION } from "@/lib/site";
import { BrandMark } from "./BrandMark";

const RESOURCE_LINKS =
  GITHUB_URL === null
    ? []
    : ([
        { href: GITHUB_URL, label: "GitHub Repository" },
        { href: `${GITHUB_URL}/issues`, label: "GitHub Issues" },
      ] as const);

interface FooterColumnProps {
  title: string;
  items: readonly { href: string; label: string }[];
  external?: boolean;
}

function FooterColumn({ title, items, external = false }: FooterColumnProps) {
  if (items.length === 0) return null;
  const headingId = `footer-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <NavSection className="gap-sm" aria-labelledby={headingId}>
      <Heading id={headingId} level={2} size="h6">
        {title}
      </Heading>
      <List marker="none" size="sm" className="gap-xs">
        {items.map((item) => (
          <ListItem key={item.href}>
            <NavLink
              href={item.href}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {item.label}
            </NavLink>
          </ListItem>
        ))}
      </List>
    </NavSection>
  );
}

/**
 * Site-wide footer. Pure Server Component — static content, zero client JS.
 * `mt-auto` pins it to the bottom of the root flex column on short pages.
 */
export function Footer() {
  return (
    <footer className="mt-3xl">
      <Separator />
      <div className="max-w-page mx-auto px-xl py-xl flex flex-col gap-xl md:flex-row md:justify-between">
        <div className="flex flex-col gap-sm">
          <div className="flex items-center gap-sm">
            <BrandMark size="sm" />
            <Badge variant="ghost" density="compact">
              {SHINUI_VERSION}
            </Badge>
          </div>
          <Text variant="muted" className="max-w-copy">
            Server-first React 19 UI for data-dense applications. RSC-safe components, 100k-row
            virtualization, zero-dependency charts, and headless hooks — with package subpaths or
            source ejection.
          </Text>
        </div>

        <Nav
          aria-label="Footer"
          orientation="horizontal"
          className="flex-wrap items-start gap-2xl md:gap-3xl"
        >
          {FOOTER_GROUPS.map((group) => (
            <FooterColumn key={group.id} title={group.title} items={group.items} />
          ))}
          <FooterColumn title="Resources" items={RESOURCE_LINKS} external />
        </Nav>
      </div>

      <div>
        <Separator />
        <div className="max-w-page mx-auto px-xl py-lg flex flex-col gap-2xs sm:flex-row sm:items-center sm:justify-between">
          <Text as="p" variant="caption" color="muted">
            © {new Date().getFullYear()} ShinUI — Released under the MIT License.
          </Text>
          <Text as="p" variant="caption" color="muted">
            Built with Bun, Next.js, and Tailwind CSS.
          </Text>
        </div>
      </div>
    </footer>
  );
}

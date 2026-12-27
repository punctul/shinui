import { Badge } from "@punctul/core/badge";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuideCard } from "@/components/docs/GuideCard";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { SettingsFormRecipe } from "./settings-form-recipe";

export const metadata = buildPageMetadata({
  title: "Settings form — ShinUI",
  description:
    "Recipe: a validated project settings form with inline errors, an error summary, async submit state, and an announced success alert.",
  path: "/docs/recipes/settings-form",
});

const SETTINGS_FORM_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "composition", label: "Composition" },
  { id: "adapt", label: "Adapt it" },
];

const COMPOSITION = [
  {
    slug: "form",
    title: "Form",
    description:
      "Validation pipeline, error summary, focus-first-invalid behavior, and pending submit state.",
  },
  {
    slug: "input",
    title: "Input",
    description: "Required project name with min-length and a pattern-constrained workspace slug.",
  },
  {
    slug: "select",
    title: "NativeSelect",
    description: "Styled native select with a placeholder and a disabled option.",
  },
  {
    slug: "switch",
    title: "Switch",
    description: "Native checkbox switch for the deployment failure notification preference.",
  },
  {
    slug: "textarea",
    title: "Textarea",
    description: "Optional multi-line release notes with a 280-character cap.",
  },
  {
    slug: "alert",
    title: "Alert",
    description: "Live success banner announced after the save resolves.",
  },
  {
    slug: "button",
    title: "Button",
    description: "Reset action; FormSubmit wraps the same button with spinner and pending state.",
  },
] as const;

export default function SettingsFormRecipePage() {
  return (
    <DocsPageShell toc={SETTINGS_FORM_TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="Settings form"
        breadcrumb="Settings form"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description={
          <>
            A complete project settings form built on <InlineCode>Form</InlineCode> and its field
            primitives. Constraints and a small Standard Schema pass produce inline errors and a
            focusable summary; a valid submit shows a pending state, then an announced success
            alert.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Client island
            </Badge>
            <Badge variant="outline" density="compact">
              HTML5 + Standard Schema
            </Badge>
            <Badge variant="outline" density="compact">
              Accessible errors
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Submit with invalid values to see the error summary, inline messages, and focus move to the first invalid field. Try the reserved slug admin or clear the project name."
        >
          <SettingsFormRecipe />
        </DocSection>

        <DocSection
          id="composition"
          title="Composition"
          description="Every piece is a documented component; follow a link for props, defaults, and its live playground."
        >
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {COMPOSITION.map((item) => (
              <GuideCard
                key={item.slug}
                href={`/docs/components/${item.slug}`}
                title={item.title}
                description={item.description}
                eyebrow="Component"
              />
            ))}
          </div>
        </DocSection>

        <DocSection
          id="adapt"
          title="Adapt it"
          description="Keep the field wiring and swap the submit handler for a Server Action or API call."
        >
          <List marker="none" tone="muted">
            <ListItem>
              Keep <InlineCode>FormField</InlineCode> names identical to your field names and submit
              payload keys; <InlineCode>FormControl</InlineCode> supplies the id, name, and ARIA
              wiring to standard controls.
            </ListItem>
            <ListItem>
              Prefer HTML5 constraints (<InlineCode>required</InlineCode>,{" "}
              <InlineCode>minLength</InlineCode>, <InlineCode>pattern</InlineCode>,{" "}
              <InlineCode>type=&quot;email&quot;</InlineCode>) for basics, and a Standard Schema
              only for rules the platform cannot express.
            </ListItem>
            <ListItem>
              Replace the timer in <InlineCode>onSubmit</InlineCode> with your mutation;{" "}
              <InlineCode>FormSubmit</InlineCode> already disables itself and shows a spinner while
              the promise is pending. Map server errors through the{" "}
              <InlineCode>serverErrors</InlineCode> prop.
            </ListItem>
            <ListItem>
              Render the success alert only after the promise resolves and keep{" "}
              <InlineCode>live</InlineCode> so assistive technology announces the result.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/settings-form" />
      </OverviewPage>
    </DocsPageShell>
  );
}

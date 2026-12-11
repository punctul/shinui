import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { Heading, Text } from "@punctul/core/typography";

const SAMPLE_COVER = "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800";
const HREF = "#clickable-cards";

export function ClickableCards() {
  return (
    <section id="clickable-cards" className="mt-3xl mb-2xl scroll-mt-20">
      <div className="mb-2xl flex flex-col gap-sm">
        <Badge variant="soft" className="w-fit mb-sm">
          Interaction Pattern
        </Badge>
        <Heading level={2} className="mb-lg">
          Clickable Cards Without Nested Actions
        </Heading>
        <Text variant="lead">
          Link the image and the title to the same destination, and keep footer actions as
          independent buttons. Never wrap the whole card in a link or attach an onClick handler to
          the card root when it contains buttons — that creates nested interactive controls and
          double-fire clicks.
        </Text>
      </div>

      <div className="mb-2xl max-w-copy">
        <Card variant="elevated">
          <CardImage src={SAMPLE_COVER} alt="Project Performance cover" href={HREF} />
          <CardHeader>
            <CardTitle>
              <a href={HREF} className="text-inherit no-underline hover:underline">
                Project Performance
              </a>
            </CardTitle>
            <CardDescription>Weekly cluster analytics and resource usage</CardDescription>
          </CardHeader>
          <CardContent>
            <Text>High-performance interface styled with OKLCH surface tokens.</Text>
          </CardContent>
          <CardFooter align="end">
            <Button variant="outline" density="compact">
              Archive
            </Button>
            <Button variant="ghost" density="compact">
              Dismiss
            </Button>
          </CardFooter>
        </Card>
      </div>

      <CodeBlock
        language="tsx"
        filename="Clickable card with independent actions"
        code={`import { Button } from "@punctul/core/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardImage, CardTitle } from "@punctul/core/card";

export function ProjectCard() {
  const href = "/projects/performance";

  return (
    <Card variant="elevated">
      <CardImage src="/cover.jpg" alt="Project Performance cover" href={href} />
      <CardHeader>
        <CardTitle>
          <a href={href} className="text-inherit no-underline hover:underline">
            Project Performance
          </a>
        </CardTitle>
        <CardDescription>Weekly cluster analytics and resource usage</CardDescription>
      </CardHeader>
      <CardContent>…</CardContent>
      <CardFooter align="end">
        <Button variant="outline">Archive</Button>
        <Button variant="ghost">Dismiss</Button>
      </CardFooter>
    </Card>
  );
}`}
      />
    </section>
  );
}

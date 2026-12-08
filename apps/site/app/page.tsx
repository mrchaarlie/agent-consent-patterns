import Link from "next/link";
import { HeroConsentMock } from "@/components/hero-consent-mock";
import { Lvl } from "@/components/lvl";
import { CATEGORIES, CATEGORY_BLURB, PATTERNS } from "@/lib/patterns";
import { TOPICS } from "@/lib/research";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <section className="grid items-center gap-12 border-b border-line py-16 sm:py-24 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow">A pattern reference · v0.1</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Consent patterns for AI&nbsp;agents
          </h1>
          {/* Plain-language definition of the project. Deliberately not
              leveled: like the h1, it's the fixed anchor a first-time reader
              lands on, and it should read the same at every reading level. */}
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink">
            The &ldquo;Allow&rdquo; dialog, rethought for agents that act on
            your behalf.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
            <Lvl level="caveman" as="span">
              Machines open your accounts, send your messages, spend your
              money. Every team building one carves its own asking-screens
              from nothing. Here are the named ways: hand over keys, say yes
              to a move, set standing rules, read the trail left behind
              &mdash; each with the why behind it, and working parts to build
              it.
            </Lvl>
            <Lvl level="human" as="span">
              Agents connect to your accounts, send your messages, spend your
              money. Right now every team shipping an agent designs those
              permission screens from scratch. This reference names the ones
              that work: how to grant access, approve an action, set standing
              rules, and show what the agent actually did &mdash; each with
              the reasoning behind it and React code you can drop in.
            </Lvl>
            <Lvl level="academic" as="span">
              Agents exercise delegated authority over accounts, messages, and
              money. Every team shipping one independently re-derives the
              consent interface for that delegation. This is the reference: a
              pattern language for permissions, approval, standing authority,
              and auditability, each pattern with its rationale, its
              anti-patterns, and a headless React implementation.
            </Lvl>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/patterns/"
              className="rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-surface transition-opacity hover:opacity-85"
            >
              Browse the patterns
            </Link>
            <Link
              href="/principles/"
              className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Read the principles
            </Link>
          </div>
        </div>
        <HeroConsentMock />
      </section>

      <section className="border-b border-line py-14">
        <p className="eyebrow">What&rsquo;s here</p>
        <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight">
          Three things, one problem
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
          <Lvl level="caveman" as="span">
            A book of the patterns, real working parts for each one, and a
            teaching for the machines that write your code.
          </Lvl>
          <Lvl level="human" as="span">
            A documented set of patterns, a working implementation of each,
            and a skill that teaches coding agents to apply them.
          </Lvl>
          <Lvl level="academic" as="span">
            A documented pattern language, a reference implementation of each
            pattern, and a distilled skill that carries the same guidance to
            coding agents.
          </Lvl>
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          <li className="rounded-lg border border-line bg-surface-raised p-5">
            <span className="eyebrow">01 · Read</span>
            <h3 className="mt-2 font-semibold tracking-tight">The patterns</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              <Lvl level="caveman" as="span">
                Each names a recurring trouble and shows the fix: parts, when
                to use it, screen reader talk, wrong turns, code.
              </Lvl>
              <Lvl level="human" as="span">
                Each pattern documents a recurring consent problem: anatomy,
                when (not) to use it, real-world examples, accessibility,
                anti-patterns, and code.
              </Lvl>
              <Lvl level="academic" as="span">
                Each pattern documents a recurring problem and its resolution:
                anatomy, applicability, accessibility semantics,
                anti-patterns, and a reference implementation.
              </Lvl>
            </p>
            <Link
              href="/patterns/"
              className="mt-3 inline-block text-sm text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Browse the patterns →
            </Link>
          </li>

          <li className="rounded-lg border border-line bg-surface-raised p-5">
            <span className="eyebrow">02 · Build</span>
            <h3 className="mt-2 font-semibold tracking-tight">
              A React library
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              <Lvl level="caveman" as="span">
                Every pattern gets a working piece in{" "}
                <Link
                  href="/library/"
                  className="font-mono text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  @agentconsent/react
                </Link>
                : plain bones, a swappable skin, screen reader friendly, free
                to take.
              </Lvl>
              <Lvl level="human" as="span">
                A working implementation of every pattern in{" "}
                <Link
                  href="/library/"
                  className="font-mono text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  @agentconsent/react
                </Link>
                : headless primitives plus a themeable default, designed to
                support WCAG 2.2 AA with axe checks on tested compositions.
                MIT licensed and published with npm provenance.
              </Lvl>
              <Lvl level="academic" as="span">
                A reference implementation of every pattern in{" "}
                <Link
                  href="/library/"
                  className="font-mono text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  @agentconsent/react
                </Link>
                : headless primitives with a themeable default skin, designed
                to support WCAG 2.2 AA. Automated axe checks cover tested
                compositions; consumers must evaluate their complete application.
                MIT licensed, with npm provenance attestation.
              </Lvl>
            </p>
            <Link
              href="/library/"
              className="mt-3 inline-block text-sm text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Read the library guide →
            </Link>
          </li>

          <li className="rounded-lg border border-line bg-surface-raised p-5">
            <span className="eyebrow">03 · Delegate</span>
            <h3 className="mt-2 font-semibold tracking-tight">
              A skill for coding agents
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              <Lvl level="caveman" as="span">
                Hand this teaching to your code-writing machine, and it builds
                asking-screens right the first time.
              </Lvl>
              <Lvl level="human" as="span">
                Install the best-practices skill into Claude Code and your
                agent applies these patterns when it builds consent flows.
              </Lvl>
              <Lvl level="academic" as="span">
                A distilled best-practices skill for coding agents: installed
                into Claude Code, it applies this guidance when generating
                consent flows.
              </Lvl>
            </p>
            <Link
              href="/skill/"
              className="mt-4 inline-block text-sm text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Read the skill guide →
            </Link>
          </li>
        </ul>
      </section>

      <section className="border-line py-14">
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            The categories at a glance
          </h2>
          <Link
            href="/patterns/"
            className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            All 12 patterns →
          </Link>
        </div>
        <p className="max-w-2xl leading-relaxed text-ink-muted">
          <Lvl level="caveman" as="span">
            Four piles, from first handing over a key to reading the mark left
            behind.
          </Lvl>
          <Lvl level="human" as="span">
            Four categories, tracing the arc from first granting access to
            reviewing what the agent did.
          </Lvl>
          <Lvl level="academic" as="span">
            Four categories tracing the delegation lifecycle: conferral,
            per-action authorization, standing policy, and accountability.
          </Lvl>
        </p>

        <ul className="mt-8 divide-y divide-line border-y border-line">
          {CATEGORIES.map((category, i) => {
            const count = PATTERNS.filter(
              (p) => p.category === category,
            ).length;
            return (
              <li
                key={category}
                className="grid gap-1 py-5 sm:grid-cols-[auto_1fr] sm:gap-6"
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className="font-mono text-xs text-ink-faint"
                    aria-hidden
                  >
                    §{i + 1}
                  </span>
                  <h3 className="w-48 font-semibold tracking-tight">
                    {category}
                    <span className="ml-2 font-mono text-xs font-normal text-ink-faint">
                      {count}
                    </span>
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-ink-muted">
                  <Lvl level="caveman" as="span">
                    {CATEGORY_BLURB[category].caveman}
                  </Lvl>
                  <Lvl level="human" as="span">
                    {CATEGORY_BLURB[category].human}
                  </Lvl>
                  <Lvl level="academic" as="span">
                    {CATEGORY_BLURB[category].academic}
                  </Lvl>
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border-t border-line py-14">
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            The research behind the patterns
          </h2>
          <Link
            href="/research/"
            className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            All research →
          </Link>
        </div>
        <p className="max-w-2xl leading-relaxed text-ink-muted">
          <Lvl level="caveman" as="span">
            What the wise ones say about machine keys, boiled down, sorted by
            subject, every saying marked with who said it. The shared
            word-list lives there too.
          </Lvl>
          <Lvl level="human" as="span">
            Summarized, attributed lessons on agent permissions from industry
            thinkers — organized by topic and paired with the shared
            glossary.
          </Lvl>
          <Lvl level="academic" as="span">
            Attributed digests of the industry literature on agent
            authorization, organized topically and colocated with the
            collection&rsquo;s controlled vocabulary.
          </Lvl>
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {TOPICS.slice(0, 3).map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/research/${topic.slug}/`}
                className="block h-full rounded-lg border border-line bg-surface-raised p-5 transition-[border-color] hover:border-line-strong"
              >
                <h3 className="font-semibold tracking-tight">{topic.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {topic.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <Link
            href="/research/"
            className="text-ink underline underline-offset-4 hover:text-ink-muted"
          >
            Browse the research →
          </Link>
          <Link
            href="/research/#glossary"
            className="text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Glossary
          </Link>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 py-12">
        <p className="text-sm text-ink-muted">
          New here? Start with{" "}
          <Link
            href="/patterns/action-preview/"
            className="text-ink underline underline-offset-4 hover:text-ink-muted"
          >
            Action Preview
          </Link>
          . If you only read one pattern, make it that one.
        </p>
        <p className="text-sm text-ink-faint">
          Reading as an agent?{" "}
          <a
            href="/llms.txt"
            className="underline underline-offset-4 hover:text-ink"
          >
            llms.txt
          </a>
        </p>
      </section>
    </div>
  );
}

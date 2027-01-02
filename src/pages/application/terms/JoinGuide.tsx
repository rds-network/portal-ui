import { Accordion, CopyButton, UnstyledButton } from "@mantine/core"
import { IconCheck, IconLink } from "@tabler/icons-react"
import { type ReactNode, useContext, useEffect, useState } from "react"
import ReactMarkdown from "react-markdown"
import { LocaleContext } from "src/app/providers/LocaleContext"
import classes from "./JoinGuide.module.scss"
import { guides } from "./libs/guide"
import type { GuideRow } from "./libs/types"

type PathKey = "contract" | "member"
const PATHS: PathKey[] = ["contract", "member"]

const Markdown = ({ children }: { children: string }) => (
    <ReactMarkdown
        components={{
            a: ({ href, children: label }: { href?: string; children?: ReactNode }) => (
                // "#semya" links to another answer on this page, everything else opens in a new tab.
                <a href={href} {...(href?.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
                    {label}
                </a>
            ),
        }}
    >
        {children}
    </ReactMarkdown>
)

const Rows = ({ rows }: { rows: GuideRow[] }) => (
    <dl className={classes.rows}>
        {rows.map((row) => (
            <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>
                    <Markdown>{row.value}</Markdown>
                </dd>
            </div>
        ))}
    </dl>
)

interface JoinGuideProps {
    /** Title saved in the admin panel; falls back to the built-in one. */
    title?: string | null
    children: ReactNode
}

export const JoinGuide = ({ title, children }: JoinGuideProps) => {
    const { locale } = useContext(LocaleContext)
    const guide = guides[locale] ?? guides.ru
    const [pathKey, setPathKey] = useState<PathKey>("contract")
    const [opened, setOpened] = useState<string[]>([])
    const path = guide.paths[pathKey]

    // /application#semya opens the answer and scrolls to it. The page renders after the browser
    // has already looked for the anchor, so the first scroll has to be done by hand.
    useEffect(() => {
        const openFromHash = () => {
            const id = window.location.hash.slice(1)
            if (!id) return
            if (guide.faq.some((group) => group.items.some((item) => item.id === id))) {
                setOpened((current) => (current.includes(id) ? current : [...current, id]))
            }
            requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
        }
        openFromHash()
        window.addEventListener("hashchange", openFromHash)
        return () => window.removeEventListener("hashchange", openFromHash)
    }, [guide])

    return (
        <div className={classes.root}>
            <header className={classes.hero}>
                <h1>{title ?? guide.title}</h1>
                <p className={classes.heroLead}>{guide.lead}</p>
                <fieldset className={classes.chooser}>
                    <legend>{guide.choose}</legend>
                    {PATHS.map((key) => (
                        <label key={key} className={classes.option}>
                            <input
                                type="radio"
                                name="join-path"
                                checked={pathKey === key}
                                onChange={() => setPathKey(key)}
                            />
                            <span>
                                <strong>{guide.paths[key].option}</strong>
                                <small>{guide.paths[key].optionHint}</small>
                            </span>
                        </label>
                    ))}
                </fieldset>
            </header>

            <nav className={classes.nav}>
                <a href="#usloviya">{guide.nav.terms}</a>
                <a href="#kak-vstupit">{guide.nav.steps}</a>
                <a href="#programmy">{guide.nav.programs}</a>
                {pathKey === "contract" && <a href="#otchetnost">{guide.nav.reporting}</a>}
                <a href="#voprosy">{guide.nav.faq}</a>
                <a href="#anketa">{guide.nav.form}</a>
            </nav>

            <section id="usloviya" aria-live="polite">
                <h2>{path.heading}</h2>
                <p>{path.lead}</p>
                <Rows rows={path.rows} />
            </section>

            <section id="kak-vstupit">
                <h2>{path.stepsHeading}</h2>
                <ol className={classes.steps}>
                    {path.steps.map((step) => (
                        <li key={step.title}>
                            <h3>
                                {step.title}
                                {step.term && <span className={classes.term}>{step.term}</span>}
                            </h3>
                            <Markdown>{step.text}</Markdown>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="programmy">
                <h2>{guide.programsHeading}</h2>
                <Markdown>{guide.programsLead}</Markdown>
                <ul className={classes.programs}>
                    {guide.programs.map((program) => (
                        <li key={program.title}>
                            <h3>{program.title}</h3>
                            <p>{program.text}</p>
                            <ul>
                                {program.tasks.map((task) => (
                                    <li key={task}>{task}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </section>

            {pathKey === "contract" && (
                <section id="otchetnost">
                    <h2>{guide.reporting.heading}</h2>
                    <p>{guide.reporting.lead}</p>
                    <Rows rows={guide.reporting.rows} />
                </section>
            )}

            <section id="voprosy">
                <h2>{guide.faqHeading}</h2>
                <p>{guide.faqLead}</p>
                <Accordion
                    multiple
                    value={opened}
                    onChange={setOpened}
                    classNames={{
                        item: classes.faqItem,
                        control: classes.faqControl,
                        label: classes.faqLabel,
                        content: classes.faqContent,
                    }}
                >
                    {guide.faq.map((group) => (
                        <div key={group.title} className={classes.faqGroup}>
                            <h3>{group.title}</h3>
                            {group.items.map((item) => (
                                <Accordion.Item key={item.id} value={item.id} id={item.id}>
                                    <Accordion.Control>{item.question}</Accordion.Control>
                                    <Accordion.Panel>
                                        <Markdown>{item.answer}</Markdown>
                                        <CopyButton
                                            value={`${window.location.origin}/application#${item.id}`}
                                            timeout={2000}
                                        >
                                            {({ copied, copy }) => (
                                                <UnstyledButton className={classes.copy} onClick={copy}>
                                                    {copied ? <IconCheck size={16} /> : <IconLink size={16} />}
                                                    {copied ? guide.copied : guide.copyLink}
                                                </UnstyledButton>
                                            )}
                                        </CopyButton>
                                    </Accordion.Panel>
                                </Accordion.Item>
                            ))}
                        </div>
                    ))}
                </Accordion>
                <div className={classes.more}>
                    <Markdown>{guide.more}</Markdown>
                </div>
            </section>

            <section id="anketa" className={classes.form}>
                <h2>{guide.formHeading}</h2>
                <p>{guide.formLead}</p>
                {children}
            </section>
        </div>
    )
}

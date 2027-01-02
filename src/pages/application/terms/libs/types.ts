/** `text`, `answer` and `lead` accept markdown: links, bold, lists. */
export type GuideRow = { label: string; value: string }
export type GuideStep = { title: string; text: string; term?: string }

export type GuidePath = {
    option: string
    optionHint: string
    heading: string
    lead: string
    rows: GuideRow[]
    stepsHeading: string
    steps: GuideStep[]
}

/** `id` is the public anchor (/application#semya). Keep it stable: people send these links in emails. */
export type GuideQuestion = { id: string; question: string; answer: string }

export type GuideContent = {
    title: string
    lead: string
    choose: string
    nav: { terms: string; steps: string; programs: string; reporting: string; faq: string; form: string }
    paths: { contract: GuidePath; member: GuidePath }
    programsHeading: string
    programsLead: string
    programs: { title: string; text: string; tasks: string[] }[]
    /** Shown only on the contract path: members do not report. */
    reporting: { heading: string; lead: string; rows: GuideRow[] }
    faqHeading: string
    faqLead: string
    faq: { title: string; items: GuideQuestion[] }[]
    copyLink: string
    copied: string
    formHeading: string
    formLead: string
    more: string
}

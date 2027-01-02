import type { GuideContent } from "./types"

export const guide: GuideContent = {
    title: "Volunteering and membership in the Russian Diaspora",
    lead: "Terms, fee, how to join and answers to common questions. Please read this before the form: it takes a few minutes.",
    choose: "Do you need a residence permit through volunteering?",
    nav: { terms: "Terms", steps: "How to join", programs: "What you can do", faq: "Questions", form: "Form" },
    paths: {
        contract: {
            option: "Yes, I need one",
            optionHint: "Volunteer contract, work every week",
            heading: "Terms for contract volunteers",
            lead: "We sign a written long-term volunteering contract with you. You use it to apply for a residence permit.",
            rows: [
                { label: "Contract term", value: "Usually **1 year** at first, then 1 or 2 years by agreement" },
                { label: "Workload", value: "**At least 10 hours a week**" },
                { label: "Report", value: "**Every week**, through this portal" },
                { label: "Format", value: "On site in Serbia, remote or mixed" },
                { label: "Pay", value: "None: this is neither employment nor a paid internship" },
                { label: "Membership fee", value: "**6,000 RSD a year**, in one payment after your form is approved" },
            ],
            stepsHeading: "From the form to the permit",
            steps: [
                {
                    title: "Fill in the form",
                    text: "Tell us in detail what you can do and what you would like to do. The fuller the form, the less often we need a call.",
                },
                {
                    title: "Wait for our reply",
                    text: "If we still have questions, we will invite you to a short interview on Telegram or Zoom.",
                },
                {
                    title: "Receive the application and payment slip",
                    text: "We email them if the decision is positive and the program has a place.",
                },
                {
                    title: "Pay the fee and send your documents",
                    term: "3 days",
                    text: "We need a scan of your passport, a scan of your valid white card (beli karton), the completed application and proof of payment. Send them through the website or to [ruskadijasporausrbiji@gmail.com](mailto:ruskadijasporausrbiji@gmail.com). [Pay the fee](https://russian.rs/forms/uplataqr.php)",
                },
                {
                    title: "Sign the contract",
                    term: "14 + 14 days",
                    text: "We send the set of documents within 14 days. You return the signed copies by post within the next 14 days.",
                },
                { title: "Start working", text: "We add you to the Telegram chat and train you if needed." },
                {
                    title: "Apply for the residence permit",
                    term: "3 and 5 days",
                    text: "Within 3 days of applying, send us confirmation that your documents were accepted. Once you receive the permit, let us know within 5 days.",
                },
            ],
        },
        member: {
            option: "No, I already have a permit",
            optionHint: "Membership with no contract or weekly reports",
            heading: "Terms for members",
            lead: "If you have temporary or permanent residence on another basis, you do not need a volunteer contract. You join the organization and take part on your own initiative.",
            rows: [
                { label: "Contract", value: "None. An **electronic membership card** confirms your membership" },
                { label: "Workload", value: "No required hours" },
                { label: "Report", value: "Not needed" },
                {
                    label: "What you can do",
                    value: "Mentoring, management, new directions. Or research, design, guides, IT, teaching",
                },
                {
                    label: "What you get",
                    value: "Programs and events, legal help, inquiries to state bodies on behalf of the organization. You can also present your own organization, including in our [Telegram channel](https://t.me/relocateserbia)",
                },
                { label: "Membership fee", value: "**6,000 RSD a year**, in one payment" },
            ],
            stepsHeading: "How to join",
            steps: [
                {
                    title: "Fill in the form",
                    text: "Mark that you do not need a residence permit and tell us what you would like to take part in.",
                },
                {
                    title: "Wait for our reply",
                    text: "If we still have questions, we will invite you to a short talk on Telegram or Zoom.",
                },
                {
                    title: "Pay the membership fee",
                    text: "After a positive decision. [Pay the fee](https://russian.rs/forms/uplataqr.php)",
                },
                {
                    title: "Receive your membership card",
                    text: "Once confirmed, you have access to everything we offer members.",
                },
            ],
        },
    },
    programsHeading: "What you can do",
    programsLead:
        "We choose a direction based on your experience and interests. A coordinator will tell you which programs are open to you. [More about the programs](https://russian.rs/participation/#programs)",
    programs: [
        { title: "City and environment", text: "Cleanups and landscaping, playground monitoring and design." },
        { title: "IT and design", text: "Websites, forms, portal modules, record keeping, graphics." },
        { title: "Information and media", text: "Guides and articles, research, social media, events." },
        { title: "Law", text: "Translating laws, letters to institutions, claims. For lawyers." },
        { title: "Education", text: "Serbian and English courses, volunteer training." },
        { title: "Psychological support", text: "Materials, seminars, help for emigrants. For psychologists." },
    ],
    faqHeading: "Common questions",
    faqLead: "Answers to what people most often ask us by email.",
    faq: [
        {
            title: "Before the form",
            items: [
                {
                    id: "mesta",
                    question: "Do you need my help now, and are there places?",
                    answer: "Places depend on the program, and their number changes. Fill in the form, list your skills and add a link to your portfolio if you have one. If the program you chose is full, you can try another one.",
                },
                {
                    id: "udalenno",
                    question: "Can I work remotely?",
                    answer: "Yes, if the task allows it: websites, texts, design, translation. Cleanups and playground monitoring happen on site. The contract names your place of residence in Serbia as the place of volunteering.",
                },
                {
                    id: "chasy",
                    question: "Can we agree on an amount of work instead of hours?",
                    answer: "You agree your tasks with a coordinator, and a task can be a specific result: videos, an article, a website improvement. But we count hours: at least 10 a week.\n\nIn the report, say what you did and how long it actually took, and attach proof. If you know you will miss a week, tell us in advance: you can make up the hours before or after.",
                },
                {
                    id: "vznos",
                    question: "Do I pay the fee before or after approval?",
                    answer: "After. First we review your form. If the decision is positive and there is a place, we send the application and payment slip.\n\nThe fee is 6,000 RSD a year (500 RSD a month, paid for the whole year at once). It pays for membership in the organization, not for volunteering. It is not refunded if you leave.",
                },
                {
                    id: "ne-v-serbii",
                    question: "I am not in Serbia yet. Can I apply?",
                    answer: "We sign contracts for a residence permit only with people who are already in Serbia legally: a valid white card is required. The organization does not issue invitations or guarantee letters for visa D.",
                },
            ],
        },
        {
            title: "Permit, work and family",
            items: [
                {
                    id: "vnzh",
                    question: "Does the contract guarantee a residence permit?",
                    answer: "No. By law, a long-term volunteering contract is a basis for temporary residence, but the decision on the permit and its renewal is made by the Ministry of the Interior (MUP), not by us.\n\nAfter you apply, MUP officers may visit and ask why you became a volunteer, what you do and how you report. That is why the work has to be real.",
                },
                {
                    id: "zarabotok",
                    question: "Can I earn from my own projects with this permit?",
                    answer: "A permit based on volunteering gives the right to work only under the volunteering contract. To be employed in Serbia you need a [single permit for residence and work](https://russian.rs/kak-poluchit-razreshenie-na-rabotu-s-vnzh-volontyora).\n\nThere is no general answer about remote income from your own projects or foreign clients. Check your situation with MUP or a lawyer before you apply.",
                },
                {
                    id: "semya",
                    question: "Can my spouse get a permit through family reunification?",
                    answer: "Yes. The spouse and family members of a foreigner temporarily residing in Serbia can apply for a permit [through family reunification](https://welcometoserbia.gov.rs/воссоединение-семьи). Adults with this permit get the right to work automatically.\n\nThe application is made online at welcometoserbia.gov.rs, which also lists the documents. MUP makes the decision.",
                },
            ],
        },
        {
            title: "Contract, rights and duties",
            items: [
                {
                    id: "dogovor",
                    question: "Can I read the contract in advance?",
                    answer: "There is no ready template on the site: the contract includes your details, program, place, term and conditions. Before signing you receive the full text with annexes and have time to read it and ask questions. The contract is in Serbian.\n\nVolunteering is governed by the [Law on Volunteering](https://russian.rs/laws/zakon-o-volonterstve) (Official Gazette of RS, No. 36/2010).",
                },
                {
                    id: "prava",
                    question: "What rights does a volunteer have?",
                    answer: "You can refuse a task if it breaks the law or the contract, could harm you or others, or is morally unacceptable to you.\n\nThe organization insures volunteers against injury and occupational disease at its own expense. On request we issue a confirmation of the period and content of your work, based on our records.",
                },
                {
                    id: "obyazannosti",
                    question: "What must a volunteer do?",
                    answer: "- do the agreed tasks in person and report every week;\n- follow Serbian law, the program, safety rules and internal rules;\n- keep personal data and confidential information from third parties;\n- report anything that may affect safety or the program.\n\nA volunteer is liable for damage caused intentionally or through gross negligence.",
                },
                {
                    id: "prekrashchenie",
                    question: "Can I stop volunteering early?",
                    answer: "Yes, at any time. Send a written notice; you do not have to give a reason. The fee is not refunded.\n\nThe organization may end the contract if the program is over, it cannot continue, the volunteer does not fulfil their duties (for example, stops reporting and responding) or endangers others.",
                },
            ],
        },
    ],
    copyLink: "Copy link to this answer",
    copied: "Link copied",
    formHeading: "Go to the form",
    formLead: "Tick both boxes to activate the button.",
    more: "More on russian.rs: [volunteer contract](https://russian.rs/about/volunteer-contract/), [participation and programs](https://russian.rs/participation/), [organization documents](https://russian.rs/about/documents/).",
}

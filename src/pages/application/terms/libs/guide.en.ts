import type { GuideContent } from "./types"

export const guide: GuideContent = {
    title: "Volunteering and membership in the Russian Diaspora",
    lead: "Terms, fee, how to join and answers to common questions. Please read this before the form: it takes a few minutes.",
    choose: "Do you need a residence permit through volunteering?",
    nav: {
        terms: "Terms",
        steps: "How to join",
        programs: "What you can do",
        reporting: "Reporting",
        faq: "Questions",
        form: "Form",
    },
    paths: {
        contract: {
            option: "Yes, I need one",
            optionHint: "Volunteer contract, work every week",
            heading: "Terms for contract volunteers",
            lead: "We sign a written long-term volunteering contract with you. You use it to apply for a residence permit.",
            rows: [
                { label: "Contract term", value: "Usually **1 year** at first, then 1 or 2 years by agreement" },
                { label: "Workload", value: "**At least 10 hours a week**" },
                { label: "Report", value: "**Every week**, through this portal. [Details](#otchetnost)" },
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
                    text: "Within 14 days we email you the contract and questionnaire. Check your details, print two copies, sign them in blue ink and post both to us within 14 days. We sign them and send you a scan, which is enough for the online permit application.",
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
    programsHeading: "What volunteers do",
    programsLead:
        "We summed up the reports for 2026: more than 5,200 reports and 53,000 hours of work. We choose a direction based on your experience and interests. A coordinator will tell you which programs are open to you. [More about the programs](https://russian.rs/participation/#programs)",
    programs: [
        {
            title: "City and environment",
            text: "The largest program: almost half of the volunteers work here.",
            tasks: [
                "clean yards, parks, riverbanks and roadsides and mark cleanups on Ekomapa",
                "organize joint cleanups and buy supplies",
                "measure playgrounds, make drawings and 3D designs of yards",
                "write and check articles about the environment, film videos",
            ],
        },
        {
            title: "Media and Uglavnom",
            text: "Texts, filming and social media.",
            tasks: [
                "write, edit and fact-check articles, do interviews",
                "run the Telegram channel and social media",
                "edit videos and reels",
                "take and process photos for the photo bank",
            ],
        },
        {
            title: "Information and guides",
            text: "Guides to life in Serbia for russian.rs.",
            tasks: [
                "collect and check information",
                "write new guides and update old ones",
                "edit texts and prepare them for publication",
                "fill in cards of craftsmen and services on Radimo",
            ],
        },
        {
            title: "Education",
            text: "Classes and learning materials.",
            tasks: [
                "teach Serbian, English and Spanish",
                "run the conversation and book clubs",
                "write online courses for the Academy",
                "help with CVs and interview preparation",
            ],
        },
        {
            title: "Law",
            text: "Serbian laws in Russian. The program is meant for lawyers.",
            tasks: [
                "translate laws from Serbian",
                "check terms and edit translations",
                "fill in law cards and publish them on the site",
            ],
        },
        {
            title: "IT",
            text: "Diaspora websites and services: the portal, Radimo, forms.",
            tasks: ["build and fix features", "review code and test", "look after security and data protection"],
        },
        {
            title: "Design",
            text: "Graphics and interfaces.",
            tasks: ["design websites and apps", "design posts, posters and merch", "make illustrations and typefaces"],
        },
        {
            title: "Coordination",
            text: "Help for the team and new volunteers.",
            tasks: ["answer applicants and help with documents", "prepare contracts", "check reports"],
        },
    ],
    reporting: {
        heading: "Reporting",
        lead: "Reports are for those with a volunteer contract. They confirm that you really do the work, including for the Ministry of the Interior (MUP).",
        rows: [
            {
                label: "Where",
                value: "In your account on this portal, under “New report”. We give you access after the contract is signed",
            },
            { label: "How often", value: "**One report a week** with all the tasks of that week" },
            { label: "Deadline", value: "No later than **Monday** of the following week" },
            { label: "Hours", value: "**At least 10 hours** a week. Overtime is kept and can cover leave" },
            {
                label: "What to include",
                value: "For each task: what you did, the date, the hours, the result and the coordinator who will accept the work. [How to fill it in](#otchety)",
            },
            {
                label: "Proof",
                value: "A link or files. [What counts](#podtverzhdenie). Mark a cleanup on [Ekomapa](https://ekomapa.rs) first: the report is accepted once the point is approved there",
            },
            {
                label: "Review",
                value: "Up to 7 days. If a report is returned with a comment, correct it and send it again",
            },
            {
                label: "If you cannot make it",
                value: "Tell your coordinator in advance. If there is no report for two weeks and you have not agreed on this, the contract may be terminated and MUP informed",
            },
        ],
    },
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
                    id: "kto",
                    question: "Who can join? Do I need a degree or Serbian?",
                    answer: "Any Russian-speaking adult who is in Serbia legally can join. Citizenship does not matter: we accept citizens of Russia, Kazakhstan, Kyrgyzstan and other countries.\n\nA degree is needed only for the Law program, which is for lawyers. Elsewhere skills and experience count more. The form sets no required level of Serbian. But the contract is in Serbian, and you need to understand what you sign.",
                },
                {
                    id: "udalenno",
                    question: "Can I work remotely or from another city?",
                    answer: "Yes, if the task allows it: websites, texts, design, translation. Cleanups and playground monitoring happen on site, in cities where we have groups.\n\nYou do not have to live in Novi Sad: the contract names your place of residence in Serbia as the place of volunteering.",
                },
                {
                    id: "chasy",
                    question: "Can we agree on an amount of work instead of hours?",
                    answer: "Yes, the amount can be set in results: videos, articles, a website improvement. You agree your tasks with a coordinator. But the report is still counted in hours: at least 10 a week. Say what you did and how long it actually took, and attach proof.\n\nIf a task is not tied to a time, you can do it in the evening or at the weekend. If you know you will miss a week, tell us in advance and take leave. Leave requires overtime: work more than 10 hours in other weeks, and those hours cover it. Hours for leave are not simply written off.",
                },
                {
                    id: "ne-v-serbii",
                    question: "I am not in Serbia yet. Can I apply?",
                    answer: "We can meet online and discuss the program in advance. But we sign contracts for a residence permit only with people who are already in Serbia legally: a valid white card is required.\n\nThe organization does not issue invitations or guarantee letters for visa D. We do not help with relocation money or housing.",
                },
                {
                    id: "srok",
                    question: "How long does it take? Can it be urgent?",
                    answer: "A contract cannot be done in a day or two: the signed originals reach us by post, and only then do we send the scan. Allow several weeks and apply early, not in the last days of your legal stay.\n\nIf you are in a hurry, send the documents by express post or arrange to bring them to Novi Sad in person.",
                },
            ],
        },
        {
            title: "Money and documents",
            items: [
                {
                    id: "vznos",
                    question: "Do I pay the fee before or after approval?",
                    answer: "After. First we review your form. If the decision is positive and there is a place, we send the application and payment slip.\n\nThe fee is 6,000 RSD a year (500 RSD a month, paid for the whole year at once). It pays for membership in the organization, not for volunteering. It is not refunded if you leave.",
                },
                {
                    id: "rashody",
                    question: "What other costs are there besides the fee?",
                    answer: "We have no other mandatory payments: only the membership fee of 6,000 RSD once a year. When you apply for the permit, you pay yourself:\n\n- the state fee, about 24,400 RSD. The portal shows the exact amount when you pay;\n- postage for your documents;\n- the bank statement, if your bank charges for it.",
                },
                {
                    id: "bank",
                    question: "Do I need money in an account and insurance?",
                    answer: "By law, no, but we recommend preparing both. Article 8 of the Rulebook on approving temporary residence (Official Gazette of RS, No. 6/2024) does not include a bank statement or insurance in the list of documents for volunteers. In practice some MUP offices still ask for them.\n\nTo save time, attach an official stamped bank statement. No amount is set. In our volunteers' experience, 1,000 euros or more was enough. If no bank will open an account for you, write to us before you apply.\n\nThe organization does not give money for living costs or act as a sponsor.",
                },
                {
                    id: "dokumenty",
                    question: "Which documents do you provide, and what do I need?",
                    answer: "**From the organization:** the volunteering contract, proof of registration with the Ministry of Labour, the APR certificate and the volunteering program.\n\n**From you:** a passport (valid at least 3 months longer than the permit), a white card no older than 30 days, documents from your landlord, a photo and a card to pay the state fee. We also recommend [a bank statement](#bank).\n\nYou apply yourself, online. [Step-by-step guide in Russian](https://russian.rs/guides/vnzh-po-volonterstvu-v-serbii)",
                },
            ],
        },
        {
            title: "Permit and family",
            items: [
                {
                    id: "vnzh",
                    question: "Does the contract guarantee a permit? Have people received one?",
                    answer: "The contract is a legal basis for temporary residence, but the Ministry of the Interior (MUP) makes the decision, so we cannot promise a result.\n\nWe have more than 100 volunteers, and there has been only one refusal in all this time. The volunteer submitted an incomplete set of documents, did not add to it despite MUP's requests and did not tell us. If MUP asks you for anything, write to us right away.\n\nAfter you apply, MUP officers may visit and ask why you became a volunteer, what you do and how you report. That is why it is important to volunteer for the agreed number of hours and to submit your reports on the portal every week. [How to submit reports](#otchety)",
                },
                {
                    id: "semya",
                    question: "Can my spouse get a permit through family reunification?",
                    answer: "Yes. The spouse and family members of a foreigner temporarily residing in Serbia can apply for a permit [through family reunification](https://welcometoserbia.gov.rs/воссоединение-семьи). Adults with this permit get the right to work automatically.\n\nThe application is made online at welcometoserbia.gov.rs, which also lists the documents. MUP makes the decision.",
                },
                {
                    id: "oba",
                    question: "Can my spouse or adult child join as well?",
                    answer: "Yes. Each adult fills in their own form, pays their own fee and gets a separate contract. Each has their own 10 hours a week and their own reports.\n\nAnother option: one person volunteers and the others apply [for family reunification](#semya). Most families do this.",
                },
                {
                    id: "prodlenie",
                    question: "Can I renew the contract and permit? Does the time count towards permanent residence?",
                    answer: "Yes. A volunteering permit is usually issued for a year and then renewed. In the second year the contract can be for 1 or 2 years, and the fee is paid for each year of the contract.\n\nTo renew, press “Extend” in your account, pay the fee and send the receipt, your passport and both sides of your permit card. You must have no overdue reports. You can apply to renew the permit 3 months before it expires. Renewal does not interrupt the period required for permanent residence.",
                },
                {
                    id: "smena",
                    question: "I have a permit on another basis. Can I switch to volunteering?",
                    answer: "Yes, people often come to us after a “talent” permit. It is better not to give up your current permit but to apply for renewal and state the new basis: volunteering. The period required for permanent residence is then not interrupted.\n\nYou need our contract before you apply, so fill in the form 3–4 months before your permit expires. If the basis has already ended (for example, you left your job), write to us right away.",
                },
                {
                    id: "zarabotok",
                    question: "Can I earn money remotely with this permit?",
                    answer: "Yes, you can work remotely and earn from your own projects. You cannot take a job in a Serbian company on this permit: the card states the right to work in accordance with its basis, that is, volunteering. Employment requires a [single permit](https://russian.rs/kak-poluchit-razreshenie-na-rabotu-s-vnzh-volontyora).\n\nThe law does not specifically describe remote work for foreign clients. Check taxes and your own situation with an adviser.",
                },
            ],
        },
        {
            title: "Reports and resources",
            items: [
                {
                    id: "otchety",
                    question: "How do I submit reports on the portal?",
                    answer: "Submit the report for each week no later than Monday of the following week, in your account under “New report”. It must add up to at least 10 hours a week. Split the work into tasks and for each one give:\n\n- a name and a detailed description of what you did;\n- the date and how many hours it actually took;\n- the result: a link or files;\n- the customer: the program coordinator who will accept the report.\n\nIf you worked on different days, split the work into separate tasks. If you are continuing a task from last week, show what is new.\n\nThe coordinator accepts the report or returns it with a comment. In that case correct it and send it again.\n\nThe [reporting guide](https://portal.russian.rs/reporting-guide) with examples and pictures opens after you log in to the portal.",
                },
                {
                    id: "podtverzhdenie",
                    question: "How do I prove the work in a report?",
                    answer: "With a link that shows the work, or with files: a photo, a screenshot, a document. You can attach up to 15 files to a task, up to 5 MB each.\n\n- **Guides, articles, laws, Uglavnom, Academy courses:** a link to the material in our system. A draft is fine too: it has a temporary link.\n- **IT, design, social media:** GitHub, Figma, Miro, a published post.\n- **Cleanups and playground monitoring:** photos from the site.\n- **Classes:** a photo of the class or a lesson plan.\n\nIf the description is short and there is no proof, the report may be returned.",
                },
                {
                    id: "resursy",
                    question: "What resources can I use?",
                    answer: "After you join, you get access to the portal. The [“Our resources”](https://portal.russian.rs/resources) section collects working links:\n\n- the diaspora photo and video banks;\n- the [russian.rs](https://russian.rs) and [Uglavnom](https://uglavnom.rs) websites and the login to their editorial offices;\n- [Ekomapa](https://ekomapa.rs): the map of Clean City cleanups;\n- [Diaspora Academy](https://academy.russian.rs) courses;\n- the MUP directory: addresses, phone numbers and emails of the departments for foreigners.\n\nThe websites, Ekomapa and the Academy are open to everyone. The rest is available after you log in to the portal.",
                },
            ],
        },
        {
            title: "Contract, rights and duties",
            items: [
                {
                    id: "dogovor",
                    question: "Can I read the contract in advance?",
                    answer: "There is no ready template on the site: the contract includes your details, program, place, term and conditions. Before signing you receive the full text with annexes and have time to read it and ask questions. The contract is in Serbian.\n\nYou can bring the signed copies to Novi Sad in person if you arrange a time in advance.\n\nVolunteering is governed by the [Law on Volunteering](https://russian.rs/laws/zakon-o-volonterstve) (Official Gazette of RS, No. 36/2010).",
                },
                {
                    id: "prava",
                    question: "What rights does a volunteer have?",
                    answer: "You can refuse a task if it breaks the law or the contract, could harm you or others, or is morally unacceptable to you.",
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
        {
            title: "If you need help",
            items: [
                {
                    id: "status",
                    question: "I sent the form but have no reply. What should I do?",
                    answer: "Check your spam folder and Telegram messages: a coordinator may write there too. A common reason for silence is a mistake in the username or someone else's email in the form.\n\nIf you saw an error when sending the form or have waited a long time, write to [apply@russian.rs](mailto:apply@russian.rs). Give your name, the date of the form and a correct contact.",
                },
                {
                    id: "rabota",
                    question: "Do you help find a job or housing?",
                    answer: "No. We do not arrange employment, pay volunteers or provide housing. Volunteering does not replace a job, so think ahead about what you will live on.",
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

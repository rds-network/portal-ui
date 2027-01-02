import type { GuideContent } from "./types"

export const guide: GuideContent = {
    title: "Volontiranje i članstvo u Ruskoj dijaspori",
    lead: "Uslovi, članarina, način pristupanja i odgovori na česta pitanja. Pročitajte pre upitnika: potrebno je nekoliko minuta.",
    choose: "Da li vam je potreban boravak po osnovu volontiranja?",
    nav: { terms: "Uslovi", steps: "Kako pristupiti", programs: "Čime se baviti", faq: "Pitanja", form: "Upitnik" },
    paths: {
        contract: {
            option: "Da, potreban je",
            optionHint: "Ugovor o volontiranju, rad svake nedelje",
            heading: "Uslovi za volontera po ugovoru",
            lead: "Sa vama zaključujemo pisani ugovor o dugoročnom volontiranju. Uz njega podnosite zahtev za privremeni boravak.",
            rows: [
                {
                    label: "Trajanje ugovora",
                    value: "Prve godine obično **1 godina**, zatim 1 ili 2 godine po dogovoru",
                },
                { label: "Obim rada", value: "**Najmanje 10 sati nedeljno**" },
                { label: "Izveštaj", value: "**Svake nedelje**, preko ovog portala" },
                { label: "Način rada", value: "Na licu mesta u Srbiji, na daljinu ili kombinovano" },
                { label: "Zarada", value: "Ne isplaćuje se: ovo nije zaposlenje ni plaćena praksa" },
                { label: "Članarina", value: "**6000 dinara godišnje**, jednom uplatom nakon odobrenja upitnika" },
            ],
            stepsHeading: "Od upitnika do boravka",
            steps: [
                {
                    title: "Popunite upitnik",
                    text: "Napišite detaljno šta umete i čime želite da se bavite. Što je upitnik potpuniji, to je ređe potreban razgovor.",
                },
                {
                    title: "Sačekajte odgovor",
                    text: "Ako ostane pitanja, pozvaćemo vas na kratak razgovor putem Telegrama ili Zooma.",
                },
                {
                    title: "Primite pristupnicu i uplatnicu",
                    text: "Šaljemo ih na e-mail ako je odluka pozitivna i u programu ima mesta.",
                },
                {
                    title: "Uplatite članarinu i pošaljite dokumenta",
                    term: "3 dana",
                    text: "Potrebni su sken pasoša, sken važećeg belog kartona, popunjena pristupnica i dokaz o uplati. Pošaljite preko sajta ili na [ruskadijasporausrbiji@gmail.com](mailto:ruskadijasporausrbiji@gmail.com). [Uplatite članarinu](https://russian.rs/forms/uplataqr.php)",
                },
                {
                    title: "Potpišite ugovor",
                    term: "14 + 14 dana",
                    text: "U roku od 14 dana šaljemo komplet dokumenata. U narednih 14 dana vraćate potpisane primerke poštom.",
                },
                { title: "Počnite sa radom", text: "Uključujemo vas u Telegram grupu i po potrebi obučavamo." },
                {
                    title: "Podnesite zahtev za boravak",
                    term: "3 i 5 dana",
                    text: "U roku od 3 dana od podnošenja pošaljite nam potvrdu o prijemu dokumenata. Kada dobijete boravak, obavestite nas u roku od 5 dana.",
                },
            ],
        },
        member: {
            option: "Ne, već imam boravak",
            optionHint: "Članstvo bez ugovora i nedeljnih izveštaja",
            heading: "Uslovi za člana organizacije",
            lead: "Ako imate privremeni ili stalni boravak po drugom osnovu, ugovor o volontiranju nije potreban. Pristupate organizaciji i učestvujete na sopstvenu inicijativu.",
            rows: [
                { label: "Ugovor", value: "Ne zaključuje se. Članstvo potvrđuje **elektronska članska karta**" },
                { label: "Obim rada", value: "Nema obaveznih sati" },
                { label: "Izveštaj", value: "Nije potreban" },
                {
                    label: "Čime se baviti",
                    value: "Mentorstvo, upravljanje, novi pravci. Ili rad sa informacijama, dizajn, vodiči, IT, obuka",
                },
                {
                    label: "Šta dobijate",
                    value: "Učešće u programima i događajima, pravna pomoć, zahtevi državnim organima u ime organizacije. Možete predstaviti i svoju organizaciju, između ostalog na [Telegram kanalu](https://t.me/relocateserbia)",
                },
                { label: "Članarina", value: "**6000 dinara godišnje**, jednom uplatom" },
            ],
            stepsHeading: "Kako pristupiti",
            steps: [
                {
                    title: "Popunite upitnik",
                    text: "Označite da vam boravak nije potreban i napišite u čemu želite da učestvujete.",
                },
                {
                    title: "Sačekajte odgovor",
                    text: "Ako ostane pitanja, pozvaćemo vas na kratak razgovor putem Telegrama ili Zooma.",
                },
                {
                    title: "Uplatite članarinu",
                    text: "Nakon pozitivne odluke. [Uplatite članarinu](https://russian.rs/forms/uplataqr.php)",
                },
                {
                    title: "Primite člansku kartu",
                    text: "Nakon potvrde dostupne su vam sve pogodnosti za članove.",
                },
            ],
        },
    },
    programsHeading: "Čime se možete baviti",
    programsLead:
        "Pravac biramo prema vašem iskustvu i interesovanjima. Koji su programi otvoreni za vas, reći će vam koordinator. [Više o programima](https://russian.rs/participation/#programs)",
    programs: [
        { title: "Grad i ekologija", text: "Čišćenje i uređenje, praćenje stanja i projekti dečjih igrališta." },
        { title: "IT i dizajn", text: "Sajtovi, obrasci, moduli portala, evidencija, grafika." },
        { title: "Informacije i mediji", text: "Vodiči i članci, istraživanje, društvene mreže, događaji." },
        { title: "Pravo", text: "Prevod zakona, dopisi institucijama, prigovori. Za pravnike." },
        { title: "Obuka", text: "Kursevi srpskog i engleskog, obuka volontera." },
        { title: "Psihološka podrška", text: "Materijali, seminari, pomoć emigrantima. Za psihologe." },
    ],
    faqHeading: "Česta pitanja",
    faqLead: "Odgovori na ono što nas najčešće pitate u porukama.",
    faq: [
        {
            title: "Pre upitnika",
            items: [
                {
                    id: "mesta",
                    question: "Da li vam je sada potrebna moja pomoć i ima li mesta?",
                    answer: "Mesta zavise od programa i njihov broj se menja. Popunite upitnik, navedite veštine i dodajte link ka portfoliju ako ga imate. Ako u izabranom programu nema mesta, možete se oprobati u drugom.",
                },
                {
                    id: "udalenno",
                    question: "Da li je moguć rad na daljinu?",
                    answer: "Da, ako zadatak to dozvoljava: sajtovi, tekstovi, dizajn, prevodi. Čišćenje i praćenje stanja igrališta obavljaju se na licu mesta. Kao mesto volontiranja u ugovoru se navodi vaše mesto stanovanja u Srbiji.",
                },
                {
                    id: "chasy",
                    question: "Možemo li se dogovoriti o obimu posla umesto o satima?",
                    answer: "Zadatke dogovarate sa koordinatorom i to može biti konkretan rezultat: video, članak, dorada sajta. Ali evidencija se vodi u satima: najmanje 10 nedeljno.\n\nU izveštaju navedite šta ste uradili i koliko je to zaista trajalo i priložite dokaz. Ako znate da ćete propustiti nedelju, javite unapred: sate možete nadoknaditi pre ili posle.",
                },
                {
                    id: "vznos",
                    question: "Kada se plaća članarina: pre ili posle odobrenja?",
                    answer: "Posle. Prvo razmatramo upitnik, a zatim, ako je odluka pozitivna i ima mesta, šaljemo pristupnicu i uplatnicu.\n\nČlanarina iznosi 6000 dinara godišnje (500 dinara mesečno, plaća se odjednom za celu godinu). Plaća se za članstvo u organizaciji, a ne za volontiranje. U slučaju istupanja se ne vraća.",
                },
                {
                    id: "ne-v-serbii",
                    question: "Još nisam u Srbiji. Mogu li da se prijavim?",
                    answer: "Ugovor za boravak zaključujemo samo sa osobama koje već zakonito borave u Srbiji: potreban je važeći beli karton. Organizacija ne izdaje pozivna ni garantna pisma za vizu D.",
                },
            ],
        },
        {
            title: "Boravak, rad i porodica",
            items: [
                {
                    id: "vnzh",
                    question: "Da li ugovor garantuje dobijanje boravka?",
                    answer: "Ne. Po zakonu je ugovor o dugoročnom volontiranju osnov za privremeni boravak, ali odluku o boravku i njegovom produženju donosi MUP, a ne mi.\n\nNakon podnošenja zahteva službenici MUP-a mogu doći i pitati zašto ste postali volonter, čime se bavite i kako podnosite izveštaje. Zato je važno da se rad zaista obavlja.",
                },
                {
                    id: "zarabotok",
                    question: "Mogu li sa takvim boravkom da zarađujem na svojim projektima?",
                    answer: "Boravak po osnovu volontiranja daje pravo na rad samo u okviru ugovora o volontiranju. Za zaposlenje u Srbiji potrebna je [jedinstvena dozvola za boravak i rad](https://russian.rs/kak-poluchit-razreshenie-na-rabotu-s-vnzh-volontyora).\n\nO prihodu na daljinu od sopstvenih projekata ili stranih klijenata nema opšteg odgovora. Proverite svoju situaciju u MUP-u ili kod advokata pre podnošenja dokumenata.",
                },
                {
                    id: "semya",
                    question: "Može li supružnik dobiti boravak po osnovu spajanja porodice?",
                    answer: "Da. Supružnik i članovi porodice stranca koji privremeno boravi u Srbiji mogu podneti zahtev za boravak [po osnovu spajanja porodice](https://welcometoserbia.gov.rs/воссоединение-семьи). Odrasli sa takvim boravkom automatski dobijaju pravo na rad.\n\nZahtev se podnosi onlajn na portalu welcometoserbia.gov.rs, gde je i spisak dokumenata. Odluku donosi MUP.",
                },
            ],
        },
        {
            title: "Ugovor, prava i obaveze",
            items: [
                {
                    id: "dogovor",
                    question: "Mogu li unapred da pročitam ugovor?",
                    answer: "Na sajtu nema gotovog obrasca: u ugovor se unose vaši podaci, program, mesto, trajanje i uslovi. Pre potpisivanja dobijate ceo tekst sa prilozima, možete ga na miru pročitati i postaviti pitanja. Ugovor je na srpskom jeziku.\n\nOdnose sa volonterom uređuje [Zakon o volontiranju](https://russian.rs/laws/zakon-o-volonterstve) („Službeni glasnik RS“, br. 36/2010).",
                },
                {
                    id: "prava",
                    question: "Koja prava ima volonter?",
                    answer: "Možete odbiti zadatak ako je protivan zakonu ili ugovoru, može naneti štetu vama ili drugima ili je za vas moralno neprihvatljiv.\n\nOrganizacija o svom trošku osigurava volontera od povreda i profesionalnih bolesti. Na zahtev izdajemo potvrdu o periodu i sadržaju vašeg rada, na osnovu evidencije.",
                },
                {
                    id: "obyazannosti",
                    question: "Šta je volonter dužan da radi?",
                    answer: "- da dogovorene zadatke obavlja lično i podnosi izveštaj svake nedelje;\n- da poštuje zakone Srbije, program, pravila bezbednosti i interna pravila;\n- da ne prenosi drugima lične podatke i poverljive informacije;\n- da javi sve što može uticati na bezbednost ili sprovođenje programa.\n\nVolonter odgovara za štetu koju prouzrokuje namerno ili grubom nepažnjom.",
                },
                {
                    id: "prekrashchenie",
                    question: "Mogu li da prekinem volontiranje pre roka?",
                    answer: "Da, u bilo kom trenutku. Podnesite pisanu izjavu, razlog ne morate navoditi. Članarina se ne vraća.\n\nOrganizacija može raskinuti ugovor ako je program završen, nema uslova za njegov nastavak, volonter ne ispunjava obaveze (na primer, prestao je da šalje izveštaje i da se javlja) ili ugrožava druge.",
                },
            ],
        },
    ],
    copyLink: "Kopiraj link ka odgovoru",
    copied: "Link je kopiran",
    formHeading: "Pređite na upitnik",
    formLead: "Označite obe stavke da bi dugme postalo aktivno.",
    more: "Više na russian.rs: [ugovor o volontiranju](https://russian.rs/about/volunteer-contract/), [učešće i programi](https://russian.rs/participation/), [dokumenta organizacije](https://russian.rs/about/documents/).",
}

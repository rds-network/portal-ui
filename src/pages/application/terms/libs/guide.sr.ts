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
                    text: "U roku od 14 dana šaljemo vam ugovor i upitnik e-mailom. Proverite podatke, odštampajte dva primerka, potpišite plavom olovkom i u roku od 14 dana pošaljite nam oba poštom. Mi ih potpisujemo i šaljemo sken, koji je dovoljan za onlajn zahtev za boravak.",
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
                    id: "kto",
                    question: "Ko može da pristupi? Da li su potrebni diploma i srpski?",
                    answer: "Može da pristupi svaka punoletna osoba koja govori ruski i zakonito boravi u Srbiji. Državljanstvo nije važno: primamo državljane Rusije, Kazahstana, Kirgistana i drugih zemalja.\n\nDiploma je potrebna samo za program „Pravo“, koji je za pravnike. U ostalim programima važniji su veštine i iskustvo. U upitniku nema uslova o nivou srpskog. Ali ugovor je na srpskom i treba da razumete šta potpisujete.",
                },
                {
                    id: "udalenno",
                    question: "Da li je moguć rad na daljinu ili iz drugog grada?",
                    answer: "Da, ako zadatak to dozvoljava: sajtovi, tekstovi, dizajn, prevodi. Čišćenje i praćenje stanja igrališta obavljaju se na licu mesta, u gradovima gde imamo grupe.\n\nNe morate živeti u Novom Sadu: kao mesto volontiranja u ugovoru se navodi vaše mesto stanovanja u Srbiji.",
                },
                {
                    id: "chasy",
                    question: "Možemo li se dogovoriti o obimu posla umesto o satima?",
                    answer: "Da, obim se može odrediti u rezultatima: video, članci, dorada sajta. Zadatke dogovarate sa koordinatorom. Ali izveštaj se i dalje računa u satima: najmanje 10 nedeljno. Navedite šta ste uradili i koliko je to zaista trajalo i priložite dokaz.\n\nAko zadatak nije vezan za određeno vreme, možete ga raditi uveče i vikendom. Ako znate da ćete propustiti nedelju, javite unapred i uzmite odmor. Za njega je potreban višak sati: u drugim nedeljama radite više od 10 sati i ti sati pokrivaju odmor. Sati za odmor se ne otpisuju sami po sebi.",
                },
                {
                    id: "ne-v-serbii",
                    question: "Još nisam u Srbiji. Mogu li da se prijavim?",
                    answer: "Možemo se upoznati i razgovarati o programu unapred, onlajn. Ali ugovor za boravak zaključujemo samo sa osobama koje već zakonito borave u Srbiji: potreban je važeći beli karton.\n\nOrganizacija ne izdaje pozivna ni garantna pisma za vizu D. Ne pomažemo novcem za preseljenje ni smeštajem.",
                },
                {
                    id: "srok",
                    question: "Koliko traje postupak? Može li hitno?",
                    answer: "Ugovor se ne može završiti za dan ili dva: potpisani originali stižu nam poštom i tek onda šaljemo sken. Računajte na nekoliko nedelja i prijavite se na vreme, a ne poslednjih dana zakonitog boravka.\n\nAko žurite, pošaljite dokumenta brzom poštom ili dogovorite da ih lično donesete u Novi Sad.",
                },
            ],
        },
        {
            title: "Novac i dokumenta",
            items: [
                {
                    id: "vznos",
                    question: "Kada se plaća članarina: pre ili posle odobrenja?",
                    answer: "Posle. Prvo razmatramo upitnik, a zatim, ako je odluka pozitivna i ima mesta, šaljemo pristupnicu i uplatnicu.\n\nČlanarina iznosi 6000 dinara godišnje (500 dinara mesečno, plaća se odjednom za celu godinu). Plaća se za članstvo u organizaciji, a ne za volontiranje. U slučaju istupanja se ne vraća.",
                },
                {
                    id: "rashody",
                    question: "Koji su troškovi osim članarine?",
                    answer: "Nemamo drugih obaveznih uplata: samo članarina od 6000 dinara jednom godišnje. Kada podnosite zahtev za boravak, sami plaćate:\n\n- državnu taksu, oko 24.400 dinara. Tačan iznos prikazuje portal pri plaćanju;\n- slanje dokumenata poštom;\n- potvrdu iz banke, ako je banka naplaćuje.",
                },
                {
                    id: "bank",
                    question: "Da li su potrebni novac na računu i osiguranje?",
                    answer: "Po zakonu ne, ali preporučujemo da pripremite oba dokumenta. U članu 8 Pravilnika o odobrenju privremenog boravka („Službeni glasnik RS“, br. 6/2024) potvrda iz banke i osiguranje nisu na spisku dokumenata za volontere. U praksi ih pojedine policijske uprave ipak traže.\n\nDa ne biste gubili vreme, priložite zvaničnu potvrdu banke sa pečatom. Iznos nije propisan. Po iskustvu naših volontera, bilo je dovoljno 1000 evra ili više. Ako banka neće da vam otvori račun, pišite nam pre podnošenja.\n\nOrganizacija ne daje novac za život i nije sponzor.",
                },
                {
                    id: "dokumenty",
                    question: "Koja dokumenta dajete za boravak, a šta treba od mene?",
                    answer: "**Od organizacije:** ugovor o volontiranju, potvrda o upisu u evidenciju Ministarstva rada, potvrda iz APR-a i program volontiranja.\n\n**Od vas:** pasoš (važi najmanje 3 meseca duže od boravka), beli karton ne stariji od 30 dana, dokumenta od stanodavca, fotografija i kartica za plaćanje takse. Preporučujemo i [potvrdu iz banke](#bank).\n\nZahtev podnosite sami, onlajn. [Detaljno uputstvo na ruskom](https://russian.rs/guides/vnzh-po-volonterstvu-v-serbii)",
                },
            ],
        },
        {
            title: "Boravak i porodica",
            items: [
                {
                    id: "vnzh",
                    question: "Da li ugovor garantuje boravak? Ima li uspešnih slučajeva?",
                    answer: "Ugovor je zakonski osnov za privremeni boravak, ali odluku donosi MUP, zato ne možemo obećati rezultat.\n\nImamo više od 100 volontera i za sve vreme bilo je samo jedno odbijanje. Volonter je podneo nepotpunu dokumentaciju, nije je dopunio uprkos zahtevima MUP-a i nije nas obavestio. Ako MUP nešto zatraži, odmah nam pišite.\n\nNakon podnošenja zahteva službenici MUP-a mogu doći i pitati zašto ste postali volonter, čime se bavite i kako podnosite izveštaje. Zato je važno da se aktivnost obavlja u utvrđenom obimu i da se izveštaji o njoj svake nedelje šalju preko portala. [Kako se predaju izveštaji](#otchety)",
                },
                {
                    id: "semya",
                    question: "Može li supružnik dobiti boravak po osnovu spajanja porodice?",
                    answer: "Da. Supružnik i članovi porodice stranca koji privremeno boravi u Srbiji mogu podneti zahtev za boravak [po osnovu spajanja porodice](https://welcometoserbia.gov.rs/воссоединение-семьи). Odrasli sa takvim boravkom automatski dobijaju pravo na rad.\n\nZahtev se podnosi onlajn na portalu welcometoserbia.gov.rs, gde je i spisak dokumenata. Odluku donosi MUP.",
                },
                {
                    id: "oba",
                    question: "Mogu li da pristupe i supružnik ili punoletno dete?",
                    answer: "Da. Svaka odrasla osoba popunjava svoj upitnik, plaća svoju članarinu i dobija poseban ugovor. Svako ima svojih 10 sati nedeljno i svoje izveštaje.\n\nDruga mogućnost: volontira jedna osoba, a ostali podnose zahtev [za spajanje porodice](#semya). Tako radi većina.",
                },
                {
                    id: "prodlenie",
                    question: "Mogu li da produžim ugovor i boravak? Da li se vreme računa za stalno nastanjenje?",
                    answer: "Da. Boravak po osnovu volontiranja obično se izdaje na godinu dana, a zatim se produžava. Druge godine ugovor može biti na 1 ili 2 godine, a članarina se plaća za svaku godinu ugovora.\n\nZa produženje pritisnite „Produži“ u svom nalogu, uplatite članarinu i pošaljite uplatnicu, pasoš i obe strane kartice boravka. Ne smete imati dugovanja u izveštajima. Zahtev za produženje boravka možete podneti 3 meseca pre isteka. Produženjem se period za stalno nastanjenje ne prekida.",
                },
                {
                    id: "smena",
                    question: "Imam boravak po drugom osnovu. Mogu li da pređem na volontiranje?",
                    answer: "Da, često nam dolaze nakon boravka po osnovu talenta. Bolje je da se ne odričete važećeg boravka, već da podnesete zahtev za produženje i navedete novi osnov: volontiranje. Tada se period za stalno nastanjenje ne prekida.\n\nUgovor sa nama potreban je pre podnošenja, zato popunite upitnik 3–4 meseca pre isteka boravka. Ako je osnov već prestao (na primer, dali ste otkaz), pišite nam odmah.",
                },
                {
                    id: "zarabotok",
                    question: "Mogu li sa takvim boravkom da zarađujem na daljinu?",
                    answer: "Da, možete raditi na daljinu i zarađivati na svojim projektima. Ne možete se zaposliti u srpskoj firmi: na kartici piše da imate pravo na rad u skladu sa osnovom boravka, to jest volontiranjem. Za zaposlenje je potrebna [jedinstvena dozvola](https://russian.rs/kak-poluchit-razreshenie-na-rabotu-s-vnzh-volontyora).\n\nZakon posebno ne opisuje rad na daljinu za strane klijente. Poreze i svoju situaciju proverite sa savetnikom.",
                },
            ],
        },
        {
            title: "Izveštaji i resursi",
            items: [
                {
                    id: "otchety",
                    question: "Kako se predaju izveštaji na portalu?",
                    answer: "Izveštaj se predaje svake nedelje na ličnom nalogu, u odeljku „Novi izveštaj“. Ukupno je potrebno najmanje 10 sati nedeljno. Rad podelite na zadatke i za svaki navedite:\n\n- naziv i detaljan opis: šta ste tačno uradili;\n- datum i koliko je sati to zaista trajalo;\n- rezultat: link ili fajlove;\n- naručioca: kuratora programa koji će prihvatiti izveštaj.\n\nAko ste radili različitih dana, podelite rad na posebne zadatke. Ako nastavljate zadatak od prošle nedelje, pokažite šta je novo urađeno.\n\nKurator prihvata izveštaj ili ga vraća sa komentarom. Tada ga ispravite i ponovo pošaljite.\n\n[Uputstvo za izveštavanje](https://portal.russian.rs/reporting-guide) sa primerima i slikama otvara se nakon prijave na portal.",
                },
                {
                    id: "podtverzhdenie",
                    question: "Čime se potvrđuje rad u izveštaju?",
                    answer: "Linkom na kome se vidi rad ili fajlovima: fotografijom, snimkom ekrana, dokumentom. Uz zadatak se može priložiti do 15 fajlova, svaki do 5 MB.\n\n- **Vodiči, članci, zakoni, „Uglavnom“, kursevi Akademije:** link do materijala u našem sistemu. Može i nacrt: za njega postoji privremeni link.\n- **IT, dizajn, društvene mreže:** GitHub, Figma, Miro, objavljena objava.\n- **Čišćenje i praćenje stanja igrališta:** fotografije sa lica mesta.\n- **Časovi:** fotografija časa ili plan časa.\n\nAko je opis kratak, a potvrde nema, izveštaj može biti vraćen.",
                },
                {
                    id: "resursy",
                    question: "Koje resurse mogu da koristim?",
                    answer: "Nakon učlanjenja dobijate pristup portalu. U odeljku [„Naši resursi“](https://portal.russian.rs/resources) nalaze se radni linkovi:\n\n- foto-banka i video-banka dijaspore;\n- sajtovi [russian.rs](https://russian.rs) i [„Uglavnom“](https://uglavnom.rs) i ulaz u njihove redakcije;\n- [Ekomapa](https://ekomapa.rs): mapa čišćenja programa „Čist grad“;\n- kursevi [Akademije dijaspore](https://academy.russian.rs);\n- imenik MUP-a: adrese, telefoni i mejlovi odeljenja za strance.\n\nSajtovi, Ekomapa i Akademija otvoreni su za sve. Ostalo je dostupno nakon prijave na portal.",
                },
            ],
        },
        {
            title: "Ugovor, prava i obaveze",
            items: [
                {
                    id: "dogovor",
                    question: "Mogu li unapred da pročitam ugovor?",
                    answer: "Na sajtu nema gotovog obrasca: u ugovor se unose vaši podaci, program, mesto, trajanje i uslovi. Pre potpisivanja dobijate ceo tekst sa prilozima, možete ga na miru pročitati i postaviti pitanja. Ugovor je na srpskom jeziku.\n\nPotpisane primerke možete lično doneti u Novi Sad ako unapred dogovorite vreme.\n\nOdnose sa volonterom uređuje [Zakon o volontiranju](https://russian.rs/laws/zakon-o-volonterstve) („Službeni glasnik RS“, br. 36/2010).",
                },
                {
                    id: "prava",
                    question: "Koja prava ima volonter?",
                    answer: "Možete odbiti zadatak ako je protivan zakonu ili ugovoru, može naneti štetu vama ili drugima ili je za vas moralno neprihvatljiv.",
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
        {
            title: "Ako vam treba pomoć",
            items: [
                {
                    id: "status",
                    question: "Upitnik je poslat, a odgovora nema. Šta da radim?",
                    answer: "Proverite neželjenu poštu i poruke na Telegramu: koordinator može pisati i tamo. Čest razlog je greška u korisničkom imenu ili tuđi e-mail u upitniku.\n\nAko se pri slanju pojavila greška ili dugo nema odgovora, pišite na [apply@russian.rs](mailto:apply@russian.rs). Navedite ime, datum upitnika i tačan kontakt.",
                },
                {
                    id: "rabota",
                    question: "Da li pomažete da se nađe posao ili smeštaj?",
                    answer: "Ne. Ne bavimo se zapošljavanjem, ne plaćamo volontere i ne obezbeđujemo smeštaj. Volontiranje ne zamenjuje posao, zato unapred razmislite od čega ćete živeti.",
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

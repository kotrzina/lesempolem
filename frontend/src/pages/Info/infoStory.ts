import {edition} from "../../config/edition";
import {formatRaceDate} from "../../utils/date";
import {czechNbsp} from "../../utils/typography";

/** One titled section of the invitation text. */
export interface StorySection {
    heading: string;
    paragraphs: string[];
}

/*
 * The invitation to the current edition, written by the organisers (Jiří Skoták, December 2026), used on the Info
 * page and, shortened, on the mobile homepage. Plain strings: czechNbsp adds the no-break spaces, the race date comes
 * from the edition config.
 */

/** Page title, e.g. "LESEMPOLEM 2027 – běháme srdcem, nejen nohama" (a function: the edition is read at render). */
export function storyTitle(): string {
    return `LESEMPOLEM ${edition.year} – běháme srdcem, nejen nohama`;
}

/** Place and day under the title, e.g. "Veselice, Moravský kras – sobota 15. května 2027". */
export function storyWhen(): string {
    return `Veselice, Moravský kras – ${formatRaceDate(edition.raceDate, 'weekday')}`;
}

/** Opening paragraphs: the invitation and the three distances (also on the mobile homepage). */
export const storyIntro: string[] = [
    "Zveme všechny, kteří mají rádi běhání, přírodu, dobré jídlo a společnost lidí podobně postižených běžeckou "
    + "vášní, na další ročník závodu LESEMPOLEM, navazujícího na tradiční loštický Borák.",
    "Pro běžce, ale i chodce nabízíme tři vzdálenosti – 14, 42 a 84 kilometrů. Každý si tak může zvolit míru svého "
    + "sobotního utrpení.",
].map(czechNbsp);

/** The titled sections after the intro. */
export const storySections: StorySection[] = [
    {
        heading: "Lesem, polem a Moravským krasem",
        paragraphs: [
            "Jak už název závodu LESEMPOLEM napovídá, poběžíte lesem, polem, kolem rybníků, údolími i místy "
            + "s nádhernými výhledy do krajiny Moravského krasu. Pokud budete mít čas se rozhlížet, za dobrého počasí "
            + "dohlédnete až na Vysočinu nebo na Pálavu.",
            "Lesní cesty prošly v posledních letech úpravami, ubylo výmolů a povrch se výrazně zrychlil. Počet kopců "
            + "se nám bohužel snížit nepodařilo.",
        ],
    },
    {
        heading: "U nás se nemusí jen běhat",
        paragraphs: [
            "Zejména čtrnáctikilometrový okruh se díky svému pohodovému charakteru stal oblíbenou vycházkou i pro "
            + "turisty a milovníky přírody. Chodci jsou u nás stejně vítáni jako běžci. Navíc mají jedinečnou možnost "
            + "při příjemné procházce sledovat, jak se na stejné trati dobrovolně trápí jejich sportovně založení "
            + "kolegové.",
        ],
    },
    {
        heading: "Dva závody za jeden start",
        paragraphs: [
            "Pro ty, kteří si nejsou jistí, zda zvládnou celých 84 kilometrů, máme jednoduché řešení. Přihlaste se na "
            + "ultramaraton a rozhodněte se až po absolvování maratonské vzdálenosti. Pokud usoudíte, že vám pro tento "
            + "den běhání stačilo, budete klasifikováni jako maratonci.",
            "Ultramaratonci budou zároveň zařazeni do výsledků maratonu, včetně bodového hodnocení Okresní běžecké "
            + "ligy Blansko. Ti nejlepší tak mohou získat i pomyslný double a vystoupit na stupně vítězů hned dvakrát.",
        ],
    },
    {
        heading: "Bude se závodit!",
        paragraphs: [
            "Honza Šunka u nás zvítězil už třikrát za sebou. Pomalu začínáme mít podezření, že se mu putovní pohár "
            + "uložený v naší hasičce nechce vracet. Najde se letos někdo, kdo mu jeho cestu za dalším vítězstvím "
            + "trochu zkomplikuje?",
            "Na maratonské trati se letos představí také Zdeněk Pichl, který v prosinci 2026 zaběhl téměř 44 "
            + "kilometrů náročného maratonu Praha–Dobříš na sněhu a ledu za neuvěřitelných 2:48:54, čímž překonal "
            + "dosavadní traťový rekord Ondřeje Fejfara téměř o pět minut.",
            "Pro naše domácí maratonce je to jistě zajímavá výzva. Pro nás ostatní příležitost vidět, jak rychle se dá "
            + "Moravským krasem proběhnout.",
        ],
    },
    {
        heading: "Občerstvovací stanice aneb proč se u nás nevyplatí spěchat",
        paragraphs: [
            "Naše občerstvovací stanice jsou pověstné svou pohostinností a převážně domácími dobrotami. Pořadatelé "
            + "připraví vodu, čaj, iontový nápoj, sůl, Coca-Colu a ovoce. Samozřejmostí je i možnost uložení vlastního "
            + "občerstvení v místě průběhu do dalšího kola.",
            "Díky dlouholetému přátelství s Lošticemi vás bude provázet tradiční tvarůžková pomazánka. Na všech "
            + "občerstvovacích stanicích bude k dispozici také rum. Jeho konzumace není povinná a do výsledného času "
            + "se bohužel započítává i pobyt u občerstvovacího stolu.",
            "V cíli nebude chybět poctivá domácí polévka a občerstvení včetně vegetariánského a veganského. Každý, kdo "
            + "závod dokončí, si odveze medaili a památeční startovní číslo.",
        ],
    },
    {
        heading: "Přivezte celou rodinu",
        paragraphs: [
            "Zatímco vy budete zdolávat kilometry, váš doprovod se u nás rozhodně nudit nebude. Připraveny budou "
            + "dětské běhy, nafukovací hrad, hřiště, park, občerstvení a tradiční loutkové divadlo, tentokrát "
            + "s pohádkou O kohoutovi, kose a kocourovi.",
            "Dětské běžecké kategorie stanovíme podle věku, vzrůstu a aktuálního složení startovního pole.",
            "Rodinní příslušníci závodníků mají navíc vstup na nedalekou rozhlednu zdarma.",
        ],
    },
    {
        heading: "Zázemí, parkování a přespání",
        paragraphs: [
            "Prezence a zázemí závodu jsou tradičně v kulturním domě (Informační centrum ve Veselici) v těsné "
            + "blízkosti startu a cíle. Parkovat můžete na parkovištích 200 m od prezentace. Z pátku na sobotu je "
            + "možné za symbolický poplatek přespat v kulturním domě ve vlastním spacáku.",
        ],
    },
    {
        heading: "Závod od lidí pro lidi",
        paragraphs: [
            "LESEMPOLEM není komerční běžecký podnik. Za jeho organizací stojí dobrovolníci ze spolku Kotržiny, "
            + "místních spolků a jejich přátelé. Především lidé, které baví dělat něco pro druhé.",
            "Sportovním ředitelem a propagátorem našeho závodu je legenda českého ultramaratonu Daniel Orálek, "
            + "pětinásobný mistr republiky v běhu na 100 km, pátý muž legendárního Spartathlonu a první Čech, který "
            + "zdolal extrémní ultramaraton Badwater v americkém Údolí smrti.",
            "Pro nás je však Dan především dlouholetým kamarádem, přítelem Veselice a čestným členem spolku Kotržiny. "
            + "S ohledem na jeho běžeckou minulost buďme rádi, že nám zatím nechal nejdelší trať na 84 kilometrech.",
            "Mezi přátele našeho závodu patří také řada mimořádných vytrvalců. Marcela Čadová, trojnásobná "
            + "pokořitelka řeckého Spartathlonu a mistryně světa ve své věkové kategorii v běhu na 48 hodin, náš "
            + "domácí Standa Sotolář, rovněž úspěšný absolvent Spartathlonu, který za 48 hodin dokázal uběhnout "
            + "úctyhodných 289 kilometrů, či Petr Polánka, reprezentant České republiky v běhu na 24 hodin s výkonem "
            + "přes 230 kilometrů.",
            "Těšíme se na všechny naše staré běžecké přátele, kteří se k nám rok co rok vracejí. Ondřej Prokop, "
            + "Miroslav Brída, Radek Luksza, Milan Daněk a mnozí další by svými naběhanými kilometry společně několikrát "
            + "obkroužili zeměkouli.",
            "Na všech těchto lidech si kromě jejich sportovních výkonů vážíme především jejich skromnosti, "
            + "přátelskosti a vztahu k našemu závodu. Právě u nás můžete s podobnými osobnostmi stát na jedné startovní "
            + "čáře a o pár hodin později si s nimi u jednoho stolu pochutnávat na tvarůžkové pomazánce.",
            "Každoročně k nám přijíždějí zkušení ultramaratonci z celé republiky i ze zahraničí, ale stejně rádi "
            + "přivítáme ty, kteří se na svůj první delší závod teprve chystají. U nás totiž není počet naběhaných "
            + "kilometrů podmínkou dobré společnosti.",
            "Těšíme se na všechny staré známé i na ty, kteří k nám zavítají poprvé. Věříme, že si kromě naběhaných či "
            + "nachozených kilometrů odvezete také kus naší veselické pohostinnosti a chuť se zase vrátit.",
        ],
    },
].map((section) => ({...section, paragraphs: section.paragraphs.map(czechNbsp)}));

/** Closing line, e.g. "Tak na viděnou 15. května ve Veselici!". */
export function storyClosing(): string {
    return czechNbsp(`Tak na viděnou ${formatRaceDate(edition.raceDate, 'dayMonth')} ve Veselici!`);
}

/** The forest owner's note required at the end of the invitation. */
export const forestNote = czechNbsp(
    "Konání akce umožnil podnik Lesy České republiky, s. p. Závod se koná na území, které spravuje státní podnik "
    + "Lesy České republiky – jsou to i Vaše lesy, chovejme se tady ohleduplně.",
);

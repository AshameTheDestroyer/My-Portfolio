/**
 * Where a skill label's long words may break when its tile is too narrow for them, marked with "|". The tiles show
 * these as soft hyphens, so a word breaks between syllables with a hyphen instead of running into the next tile.
 * Browsers without a hyphenation dictionary for the page's language would otherwise break it at any letter.
 */
const BREAKS = [
    "Algo|rithms",
    "Authen|ti|cation",
    "Chroma|DB",
    "Collab|o|ra|tion",
    "Commu|ni|ca|tion",
    "Compo|nents",
    "Func|tional",
    "Elec|tron.js",
    "Gen|er|a|tion",
    "Java|Script",
    "Type|Script",
    "Lang|Chain",
    "Lang|Graph",
    "Men|tor|ing",
    "Method|olo|gies",
    "Mon|goose",
    "Pri|or|i|ti|za|tion",
    "Pro|gram|ming",
    "Pro|gres|sive",
    "Re|spon|sive",
    "Re|trieval",
    "Aug|mented",
    "Struc|tures",
    "Ori|ented",
    "Algo|rith|men",
    "Authen|ti|fi|zie|rung",
    "Bereichs|über|grei|fende",
    "Daten|struk|turen",
    "Ent|wurfs|muster",
    "Funk|tio|nale",
    "Kommu|ni|ka|tion",
    "Metho|den",
    "Objekt|orien|tierte",
    "Prio|ri|sie|rung",
    "Problem|lösung",
    "Program|mie|rung",
    "Respon|sives",
    "Seman|tische",
    "Web|design",
    "Zusam|men|arbeit",
    "Auf|gaben",
];

const SOFT = new Map(BREAKS.map((word) => [word.replaceAll("|", ""), word.replaceAll("|", "\u00AD")]));

/** Also lets "SASS/SCSS" break after its slash, which browsers don't do on their own. */
export const withSoftHyphens = (label: string) =>
    label.replace(/[\p{L}\p{N}.]+/gu, (word) => SOFT.get(word) ?? word).replaceAll("/", "/\u200B");

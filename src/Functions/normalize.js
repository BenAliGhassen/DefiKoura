// Letters that normalize("NFD") does not split into letter + accent
const SPECIAL = {
  'ø': 'o', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'ı': 'i',
  'ة': 'ه', 'ى': 'ي', 'ک': 'ك', 'گ': 'ك', 'ڨ': 'ق', // Arabic letters often written for one another
};

// "Saint-Étienne" = "saint etienne", "أنس" = "انس"
export function normalizeString(str) {
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFD")                // décompose les caractères accentués en lettre + accent
    .replace(/[\u0300-\u036f]/g, "") // supprime les accents
    .replace(/[\u0640\u064b-\u065f\u0670]/g, "") // the same in Arabic: tashkeel, hamza, tatweel
    .replace(/[٠-٩]/g, digit => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replace(/[øßæœłđðıةىکگڨ]/g, letter => SPECIAL[letter])
    .replace(/['’.]/g, "")           // Eto'o = Etoo
    .replace(/[^\p{L}\p{N}]+/gu, " ") // Saint-Étienne = saint etienne
    .trim();
}

export type HashMatch = {
  name: string;
  /** Mode number for hashcat, `-m`. */
  hashcat: string;
  /** Format name for John the Ripper, `--format`. */
  john: string;
  note: string;
};

const CRYPT = "[./0-9A-Za-z]";

/** Hashes that say what they are in their first characters. */
const MARKED: [RegExp, HashMatch][] = [
  [
    /^\$krb5tgs\$/,
    {
      name: "Kerberoast ticket (TGS-REP, RC4)",
      hashcat: "13100",
      john: "krb5tgs",
      note: "A service account ticket from Active Directory.",
    },
  ],
  [
    /^\$krb5asrep\$/,
    {
      name: "AS-REP roast ticket (RC4)",
      hashcat: "18200",
      john: "krb5asrep",
      note: "From a user who does not need Kerberos pre-authentication.",
    },
  ],
  [
    new RegExp(`^\\$2[abxy]?\\$\\d{2}\\$${CRYPT}{53}$`),
    {
      name: "bcrypt",
      hashcat: "3200",
      john: "bcrypt",
      note: "Slow on purpose. The number after $2 is the cost.",
    },
  ],
  [
    /^\$argon2(id|i|d)\$/,
    {
      name: "Argon2",
      hashcat: "34000",
      john: "argon2",
      note: "Slow, and it needs a lot of memory for each guess. Hashcat reads it from version 7.",
    },
  ],
  [
    new RegExp(`^\\$1\\$${CRYPT}{1,8}\\$${CRYPT}{22}$`),
    {
      name: "MD5 crypt",
      hashcat: "500",
      john: "md5crypt",
      note: "Old Unix password files.",
    },
  ],
  [
    new RegExp(`^\\$5\\$(rounds=\\d+\\$)?${CRYPT}{1,16}\\$${CRYPT}{43}$`),
    {
      name: "SHA-256 crypt",
      hashcat: "7400",
      john: "sha256crypt",
      note: "Linux /etc/shadow.",
    },
  ],
  [
    new RegExp(`^\\$6\\$(rounds=\\d+\\$)?${CRYPT}{1,16}\\$${CRYPT}{86}$`),
    {
      name: "SHA-512 crypt",
      hashcat: "1800",
      john: "sha512crypt",
      note: "Linux /etc/shadow, the usual one.",
    },
  ],
  [
    new RegExp(`^\\$[PH]\\$${CRYPT}{31}$`),
    {
      name: "WordPress or phpBB (phpass)",
      hashcat: "400",
      john: "phpass",
      note: "MD5, many times over.",
    },
  ],
  [
    /^\*[0-9a-f]{40}$/i,
    {
      name: "MySQL 4.1 and newer",
      hashcat: "300",
      john: "mysql-sha1",
      note: "SHA-1 twice, with a star in front.",
    },
  ],
];

/** Plain hex says nothing about itself, so its length is the only clue. Likely ones first. */
const BY_LENGTH: Record<number, HashMatch[]> = {
  32: [
    {
      name: "NTLM",
      hashcat: "1000",
      john: "nt",
      note: "Windows passwords, from the SAM or Active Directory.",
    },
    { name: "MD5", hashcat: "0", john: "raw-md5", note: "Plain MD5." },
    { name: "MD4", hashcat: "900", john: "raw-md4", note: "Rare today." },
  ],
  40: [
    { name: "SHA-1", hashcat: "100", john: "raw-sha1", note: "Plain SHA-1." },
    {
      name: "MySQL 4.1 and newer, without the star",
      hashcat: "300",
      john: "mysql-sha1",
      note: "SHA-1 twice.",
    },
  ],
  64: [{ name: "SHA-256", hashcat: "1400", john: "raw-sha256", note: "Plain SHA-256." }],
  128: [
    { name: "SHA-512", hashcat: "1700", john: "raw-sha512", note: "Plain SHA-512." },
    { name: "Whirlpool", hashcat: "6100", john: "whirlpool", note: "Rare." },
  ],
};

const EMPTY_LM: HashMatch = {
  name: "Empty LM hash",
  hashcat: "3000",
  john: "lm",
  note: "Windows writes this when LM is turned off. There is nothing to crack.",
};

export function identifyHash(text: string): HashMatch[] {
  const hash = text.trim();
  const marked = MARKED.filter(([shape]) => shape.test(hash)).map(([, match]) => match);
  if (marked.length > 0) return marked;
  if (!/^[0-9a-f]+$/i.test(hash)) return [];
  if (hash.toLowerCase() === "aad3b435b51404eeaad3b435b51404ee") return [EMPTY_LM];
  return BY_LENGTH[hash.length] ?? [];
}

export const HASH_SAMPLES = [
  { name: "NTLM", hash: "b4b9b02e6f09a9bd760f388b67351e2b" },
  { name: "Kerberoast", hash: "$krb5tgs$23$*user$realm$test/spn*$a1b2c3d4e5f6..." },
  { name: "bcrypt", hash: "$2a$12$R9h/cIPz0gi.URNNXRkh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW" },
  {
    name: "SHA-512",
    hash: "ba3253876aed6bc22d4a6ff53d8406c6ad864195ed144ab5c87621b6c233b548baeae6956df346ec8c17f5ea10f35ee3cbc514797ed7ddd3145464e2a0bab413",
  },
];

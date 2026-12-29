interface ChecklistDetail {
  title: string;
  info: string;
}

export const CHECKLIST_TEMPLATES: Record<string, ChecklistDetail[]> = {
  flatt: [
    {
      title: "1. Yttertekking / Membran (PVC, Bitumen/Papp, Asfalt)",
      info: "Sjekk sveisesømmer med testnål. Ingen brennemerker eller ufullstendig oppheting.",
    },
    {
      title: "2. Overflate / Slitelag (Mekanisk beskyttelse, hellesystem, grus)",
      info: "Krever drenerende og trykkfordelende sikt under heller/grus.",
    },
    {
      title: "3. Fall og avrenning (Min. 1:40 på flate / 1:60 i renner)",
      info: "Byggforsk 525.207 krever min. 1:40 fall på ferdig flate.",
    },
    {
      title: "4. Oppkanter og gesims (Vanntett oppbrett min. 150 mm)",
      info: "Membran skal føres min. 150 mm vertikalt opp på tilstøtende vegg/parapet.",
    },
    {
      title: "5. Sluk, klemring og nødoverløp (Sikkerhet mot oversvømmelse)",
      info: "Sluk må ligge forsenket i lavpunkt. Nødoverløp er obligatorisk ved innvendig sluk.",
    },
    {
      title: "6. Gjennomføringer (Lufterør, piper, kabelgjennomføringer)",
      info: "Skal ha ferdigsveist mansjett eller godkjent klemringsløsning.",
    },
    {
      title: "7. Parapet og beslag (Fall inn mot tak, skjult festing)",
      info: "Beslag på topp parapet må ha fall inn mot takflaten.",
    },
    {
      title: "8. Vindforankring og mekanisk festing (Rand- og hjørnesoner)",
      info: "Sjekk mekanisk festing i rand- og hjørnesoner ihht. Byggforsk 544.206.",
    },
    {
      title: "9. Isolasjon og trykkfasthet (Tråkkfasthet og lunker)",
      info: "Isolasjonen må ha tilstrekkelig trykkfasthet ved gangveier.",
    },
    {
      title: "10. Dampsperre og luftsperre (Kondensrisiko)",
      info: "Dampsperren må være kontinuerlig og klemles tett.",
    },
    {
      title: "11. Bærekonstruksjon / Dekke (Betong, stålplater, tre)",
      info: "Visuell sjekk underifra. Se etter nedbøyninger eller riss.",
    },
  ],
  skratak: [
    {
      title: "1. Primærtekking (Takstein, tegl, plater, shingel)",
      info: "Sjekk for sprukne steiner og manglende stormklemmer.",
    },
    {
      title: "2. Sløyfer og lekter (Råte, dimensjonering og ventilasjon)",
      info: "Sløyfer min. 23x48 mm for god lufting under stein.",
    },
    {
      title: "3. Undertak / Sutak (Kombiundertak eller forenklet)",
      info: "Sjekk for fuktskjolder, sagging og kapillæropptrekk.",
    },
    {
      title: "4. Raft og sløyfeavslutning (Fuglenett, musebånd, dryppblikk)",
      info: "Fritt avløp fra undertak til takrenne via dryppblikk.",
    },
    {
      title: "5. Møne og gavl (Mønestein, tetteliste, vindski)",
      info: "Sjekk at mønepanne er festet og at tetteliste slipper ut luft.",
    },
    {
      title: "6. Gradrenner og skvettbeslag (Mose, korrosjon, avrenning)",
      info: "Gradrennebeslag må ha god overlapping (min. 150 mm).",
    },
    {
      title: "7. Pipe, takvinduer og gjennomføringer (Beslag og svellebånd)",
      info: "Bakkantbeslag skal ha oppbrett/sadel for avrenning.",
    },
    {
      title: "8. Takrennesystem og nedløp (Kapasitet, fall og frost)",
      info: "Sjekk at rennekroker har jevnt fall mot nedløp.",
    },
    {
      title: "9. Taksikring og snøfangere (Godkjent innfesting)",
      info: "Snøfangere må være festet direkte i bærende lekt eller sperre.",
    },
    {
      title: "10. Lufting av undertak (Fri spalte fra raft til møne)",
      info: "Min. 50 mm kontinuerlig luftespalte mellom isolasjon og undertak.",
    },
    {
      title: "11. Dampsperre og isolasjon (Innvendig tetting)",
      info: "Innvendig dampsperre (0,20 mm plast) må være klemt tett.",
    },
  ],
  balkong: [
    {
      title: "1. Overflate og slitelag (Fliser, tregolv, gummidekke)",
      info: "Slitelaget må være avtagbart eller drenert.",
    },
    {
      title: "2. Membran og tekking (Smøremembran / Bitumen / PVC)",
      info: "Sjekk at membranen er hel uten mekaniske skader.",
    },
    {
      title: "3. Oppkant mot terrassedør og fasade (Min. 150 mm oppbrett)",
      info: "Membran må trekkes min. 150 mm opp under dørterskel.",
    },
    {
      title: "4. Sluk, drenssikt og spalteavrenning",
      info: "Sluk må ha fri passasje under tralle/heller.",
    },
    {
      title: "5. Rekkverksinnfesting (Membranbrudd)",
      info: "Topp- eller sidefester til rekkverk må være vanntett forseglet.",
    },
    {
      title: "6. Frontbeslag og dryppnese (Fasadebeskyttelse)",
      info: "Frontbeslag skal kaste vannet godt ut fra fasaden.",
    },
    {
      title: "7. Dilatasjonsfuger og riss i betongelementer",
      info: "Se etter riss og sprekker i dekke/oppforede kanter.",
    },
  ],
};

export const getTemplateKey = (value: string) => {
  const normalized = value.toLowerCase();

  if (normalized.includes("flatt") || normalized.includes("papp")) {
    return "flatt";
  }

  if (
    normalized.includes("balkong") ||
    normalized.includes("terrasse") ||
    normalized.includes("altan")
  ) {
    return "balkong";
  }

  return "skratak";
};


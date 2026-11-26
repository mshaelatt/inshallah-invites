/* ===================================================================
   INVITATION SETTINGS  -  edit the text between the quotes, then save.
   Use \n inside quotes for a line break.  Leave "" to hide a line.
   =================================================================== */
window.INVITE = {
  style: "normal",                                   // normal, retro, traditional, indian, malabar, mughal, moroccan, minimal, botanical, artdeco
  lighting: "dark",                                  // dark, warm, light
  bismillah: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",   // set to false to hide
  monogram: "A&M",                                     // letters on the wax seal

  intro: {
    line1: "With the blessings of Almighty Allah",
    line2: "We invite you to the wedding reception of",
    and: "and"
  },

  groom: {
    name: "Ayaan Rahman",            // full name (splits onto two lines automatically)
    short: "Ayaan",                  // used in "Ayaan & Mehreen"
    parents: "son of Rafeeq Rahman\n& Sabeena",
    home: "Rose Villa, Kozhikode"
  },
  bride: {
    name: "Mehreen Aziz",
    short: "Mehreen",
    parents: "daughter of Abdul Aziz & Shahana",
    home: "Noor Manzil, Malappuram"
  },

  event: {
    label: "Reception",              // Reception, Nikah, Walima, Wedding...
    date: "2027-01-17",              // YYYY-MM-DD
    start: "16:00",                  // 24-hour time
    end: "21:00",
    tz: "+05:30"                     // time zone of the venue (India = +05:30)
  },

  venue: {
    label: "The venue",
    name: "Pearl Garden Convention Centre",
    place: "Calicut",
    landmark: "Near the Beach Road",
    mapLink: "",                     // paste a Google Maps link here
    caption: "We look forward to welcoming you",
    /* Optional 3D venue walkthrough: up to 3 photos, each with a depth map
       made by kit/make-depth.py. Leave the list empty to show the drawing.
       shots: [
         { image: "img/gate.jpg",  depth: "img/gate_d.png",  caption: "The entrance gate", move: "push" },
         { image: "img/hall.jpg",  depth: "img/hall_d.png",  caption: "The hall",          move: "pan"  }
       ] */
    shots: []
  },

  blessing: {
    label: "A verse on marriage",
    ayahRef: "Surah Ar-Rum · 30:21",
    and: "and a prayer"
  },

  closing: {
    label: "With love and duas",
    english: "Your presence honours us, and with you our joy is complete."
  },

  ending: "إن شاء الله",

  music: {
    file: "song.mp3",                // put the song in the music folder
    startAt: 0,                      // seconds to skip at the start
    volume: 0.85,
    loop: true,
    driveLink: ""                    // optional: a link shown when no song file is present
  }
};

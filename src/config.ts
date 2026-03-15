export const SITE = {
  website: "https://chigbo.vercel.app/",
  author: "Emmanuel Chigbo",
  profile: "https://github.com/chigboio",
  linkedIn: "https://linkedin.com/in/chigboemmanuel/",
  desc: "My personal website and blog",
  title: "Chigbo",
  ogImage: "devosfera-og.webp", // located in the public folder
  lightAndDarkMode: true,
  postPerIndex: 6,
  postPerPage: 8,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: false,
  showGalleries: false,
  showBackButton: true, // show back button in post detail
  editPost: {
    enabled: false,
    text: "Edit post",
    url: "https://github.com/chigboio/my-site/edit/main/",
  },
  dynamicOgImage: true,
  dir: "ltr", // "rtl" | "auto"
  lang: "en", // "es", // html lang code. Set this empty and default will be "en"
  timezone: "America/Chicago", // Default global timezone (IANA format) https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  introAudio: {
    enabled: false, // show/hide the player in the hero
    src: "/audio/intro-web.mp3", // path to the file (relative to /public)
    label: "INTRO.MP3", // display label in the player
    duration: 30, // duration in seconds (for the fixed progress bar)
  },
} as const;

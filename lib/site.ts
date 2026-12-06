export const site = {
  studioName: process.env.NEXT_PUBLIC_STUDIO_NAME ?? "Titan Games",
  gameName: process.env.NEXT_PUBLIC_GAME_NAME ?? "Project Titan",
  domain: "titangames.store",
  released: (process.env.NEXT_PUBLIC_GAME_RELEASED ?? "false") === "true",
  price: process.env.NEXT_PUBLIC_GAME_PRICE ?? "19.99",
  links: {
    steam: process.env.NEXT_PUBLIC_STORE_STEAM_URL ?? "",
    itch: process.env.NEXT_PUBLIC_STORE_ITCH_URL ?? "",
    download: process.env.NEXT_PUBLIC_DOWNLOAD_URL ?? "",
  },
} as const;
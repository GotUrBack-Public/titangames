import { GamesView, gamesMetadata } from "@/views/games";

export const metadata = gamesMetadata("de");

export default function Page() {
  return <GamesView lang="de" />;
}

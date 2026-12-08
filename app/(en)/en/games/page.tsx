import { GamesView, gamesMetadata } from "@/views/games";

export const metadata = gamesMetadata("en");

export default function Page() {
  return <GamesView lang="en" />;
}

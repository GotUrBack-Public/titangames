import { GameView, gameMetadata, gameParams } from "@/views/games";

export const dynamicParams = false;
export const generateStaticParams = gameParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return gameMetadata("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <GameView lang="en" slug={(await params).slug} />;
}

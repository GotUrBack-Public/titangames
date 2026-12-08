import { PostView, postMetadata, postParams } from "@/views/news";

export const dynamicParams = false;
export const generateStaticParams = postParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return postMetadata("de", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PostView lang="de" slug={(await params).slug} />;
}

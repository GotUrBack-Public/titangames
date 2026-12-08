import { NewsView, newsMetadata } from "@/views/news";

export const metadata = newsMetadata("de");

export default function Page() {
  return <NewsView lang="de" />;
}

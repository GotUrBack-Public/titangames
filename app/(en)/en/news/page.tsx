import { NewsView, newsMetadata } from "@/views/news";

export const metadata = newsMetadata("en");

export default function Page() {
  return <NewsView lang="en" />;
}

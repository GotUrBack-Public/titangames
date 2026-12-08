import { ImprintView, imprintMetadata } from "@/views/legal";

export const metadata = imprintMetadata("en");

export default function Page() {
  return <ImprintView lang="en" />;
}

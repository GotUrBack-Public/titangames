import { ImprintView, imprintMetadata } from "@/views/legal";

export const metadata = imprintMetadata("de");

export default function Page() {
  return <ImprintView lang="de" />;
}

import { SupportView, supportMetadata } from "@/views/support";

export const metadata = supportMetadata("de");

export default function Page() {
  return <SupportView lang="de" />;
}

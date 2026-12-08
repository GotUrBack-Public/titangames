import { SupportView, supportMetadata } from "@/views/support";

export const metadata = supportMetadata("en");

export default function Page() {
  return <SupportView lang="en" />;
}

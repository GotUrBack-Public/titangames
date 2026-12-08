import { PrivacyView, privacyMetadata } from "@/views/legal";

export const metadata = privacyMetadata("en");

export default function Page() {
  return <PrivacyView lang="en" />;
}

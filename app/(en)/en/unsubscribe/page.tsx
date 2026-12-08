import { UnsubscribeView, unsubscribeMetadata } from "@/views/optin";

export const metadata = unsubscribeMetadata("en");

export default function Page() {
  return <UnsubscribeView lang="en" />;
}

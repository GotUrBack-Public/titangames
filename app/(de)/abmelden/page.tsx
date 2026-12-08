import { UnsubscribeView, unsubscribeMetadata } from "@/views/optin";

export const metadata = unsubscribeMetadata("de");

export default function Page() {
  return <UnsubscribeView lang="de" />;
}

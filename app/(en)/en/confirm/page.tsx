import { ConfirmView, confirmMetadata } from "@/views/optin";

export const metadata = confirmMetadata("en");

export default function Page() {
  return <ConfirmView lang="en" />;
}

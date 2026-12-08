import { ConfirmView, confirmMetadata } from "@/views/optin";

export const metadata = confirmMetadata("de");

export default function Page() {
  return <ConfirmView lang="de" />;
}

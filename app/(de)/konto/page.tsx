import { AccountView, accountMetadata } from "@/views/account";

export const metadata = accountMetadata("de");

export default function Page() {
  return <AccountView lang="de" />;
}

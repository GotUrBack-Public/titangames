import { AccountView, accountMetadata } from "@/views/account";

export const metadata = accountMetadata("en");

export default function Page() {
  return <AccountView lang="en" />;
}

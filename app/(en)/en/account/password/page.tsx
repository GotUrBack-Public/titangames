import { PasswordView, passwordMetadata } from "@/views/account";

export const metadata = passwordMetadata("en");

export default function Page() {
  return <PasswordView lang="en" />;
}

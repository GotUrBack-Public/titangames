import { PasswordView, passwordMetadata } from "@/views/account";

export const metadata = passwordMetadata("de");

export default function Page() {
  return <PasswordView lang="de" />;
}

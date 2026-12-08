import { PressView, pressMetadata } from "@/views/press";

export const metadata = pressMetadata("de");

export default function Page() {
  return <PressView lang="de" />;
}

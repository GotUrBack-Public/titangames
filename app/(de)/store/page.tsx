import { StoreView, storeMetadata } from "@/views/store";

export const metadata = storeMetadata("de");

export default function Page() {
  return <StoreView lang="de" />;
}

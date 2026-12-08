import { StoreView, storeMetadata } from "@/views/store";

export const metadata = storeMetadata("en");

export default function Page() {
  return <StoreView lang="en" />;
}

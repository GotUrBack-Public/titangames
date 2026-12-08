import { StudioView, studioMetadata } from "@/views/studio";

export const metadata = studioMetadata("en");

export default function Page() {
  return <StudioView lang="en" />;
}

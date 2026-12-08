import { StudioView, studioMetadata } from "@/views/studio";

export const metadata = studioMetadata("de");

export default function Page() {
  return <StudioView lang="de" />;
}

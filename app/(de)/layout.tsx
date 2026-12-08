import "../globals.css";
import { RootShell, rootMetadata, rootViewport } from "@/views/shell";

export const metadata = rootMetadata("de");
export const viewport = rootViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="de">{children}</RootShell>;
}

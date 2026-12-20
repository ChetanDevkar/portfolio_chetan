import Portfolio from "./Portfolio";
import { readContent } from "@/lib/store";
export const dynamic = "force-dynamic";
export default async function Home() { return <Portfolio data={await readContent()} />; }

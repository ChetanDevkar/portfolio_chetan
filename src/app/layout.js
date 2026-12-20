import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
export const metadata = { title: "Chetan Devkar — Data Engineer & ML", description: "Portfolio of Chetan Devkar: data engineering, machine learning and full-stack projects." };
export default function RootLayout({ children }) {
  return (<html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: 'try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark"}catch(e){}' }} /></head><body className={`${sans.variable} ${mono.variable} antialiased`}>{children}</body></html>);
}

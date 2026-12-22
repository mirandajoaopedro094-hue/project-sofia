import Nav from "@/components/Nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-5 pb-32 pt-10 md:px-10 md:pb-20 md:pt-14">{children}</main>
    </>
  );
}

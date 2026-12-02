import { Header } from "@/components/Header";
import { Footer } from "@/components/home/Footer";
import { DetailPageSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <Header />
      <main>
        <DetailPageSkeleton label="Loading project" />
      </main>
      <Footer />
    </>
  );
}

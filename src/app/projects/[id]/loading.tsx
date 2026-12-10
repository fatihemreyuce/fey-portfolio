import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-28 sm:px-8">
      <Skeleton className="h-14 w-72 rounded-xl" />
      <Skeleton className="mt-5 h-5 w-full max-w-xl rounded-full" />
      <Skeleton className="mt-10 aspect-[16/10] w-full rounded-2xl" />
    </div>
  );
}

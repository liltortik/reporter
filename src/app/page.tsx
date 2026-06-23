import { Suspense } from "react";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";

function HomeRedirect() {
  const first = db.select({ id: projects.id }).from(projects).limit(1).get();
  if (first) return redirect(`/p/${first.id}/overview`);
  return redirect("/settings");
}

export default function Home() {
  return (
    <Suspense>
      <HomeRedirect />
    </Suspense>
  );
}

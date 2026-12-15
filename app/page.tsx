import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";
import { store } from "@/lib/store";
import TripApp from "@/components/TripApp";

export const dynamic = "force-dynamic";

export default async function Page() {
  const role = await currentRole();
  if (!role) redirect("/login");
  const { data, version } = await store().getTrip();
  return <TripApp initial={data} initialVersion={version} role={role} />;
}

import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await currentRole()) redirect("/");
  return <LoginForm />;
}

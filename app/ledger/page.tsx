import { redirect } from "next/navigation";

/** The spend view is internal. Old links land in the library. */
export default function LedgerAlias() {
  redirect("/app");
}

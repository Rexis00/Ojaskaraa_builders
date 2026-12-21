import { notFound } from "next/navigation";

/** Any address no other route claims: shows the site's own "not found" page, menu included. */
export default function Missing() {
  notFound();
}

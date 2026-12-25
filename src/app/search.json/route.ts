import { searchIndex } from "@/lib/searchIndex";

// A plain file in the static export: /search.json, loaded by the browser on the first search or on the Saved page
export const dynamic = "force-static";
export const GET = () => Response.json(searchIndex());

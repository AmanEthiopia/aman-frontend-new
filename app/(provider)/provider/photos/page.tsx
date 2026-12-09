import { redirect } from "next/navigation"

// Photos are managed on each listing's own page (Properties → open a listing → Photos),
// where uploads are saved. This old page only showed previews, so it now sends providers there.
export default function ProviderPhotosPage() {
  redirect("/provider/properties")
}

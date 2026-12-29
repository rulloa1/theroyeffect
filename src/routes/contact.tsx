import { createFileRoute, redirect } from "@tanstack/react-router";

/** People guess /contact. The inquiry form lives at /pricing, so send them there. */
export const Route = createFileRoute("/contact")({
  beforeLoad: () => {
    throw redirect({ to: "/pricing", statusCode: 301 });
  },
});

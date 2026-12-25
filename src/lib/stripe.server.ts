import Stripe from "stripe";

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};

export type StripeEnv = "sandbox" | "live";

const SECRET_KEY_VARS: Record<StripeEnv, { name: string; mode: string }> = {
  sandbox: { name: "STRIPE_SANDBOX_API_KEY", mode: "test" },
  live: { name: "STRIPE_LIVE_API_KEY", mode: "live" },
};

/** A Stripe secret (`sk_`) or restricted (`rk_`) key whose mode matches `env`. */
export function getStripeSecretKey(env: StripeEnv): string {
  const { name, mode } = SECRET_KEY_VARS[env];
  const key = getEnv(name);
  if (!key.startsWith(`sk_${mode}_`) && !key.startsWith(`rk_${mode}_`)) {
    throw new Error(
      `${name} must be a Stripe ${mode}-mode secret key (sk_${mode}_ or rk_${mode}_)`,
    );
  }
  return key;
}

/**
 * Which Stripe environment this deployment transacts in.
 *
 * Never take this from the caller on a public endpoint: with the environment as
 * an input, anyone could ask for a sandbox checkout, pay with a test card, and
 * have the result recorded as a real payment.
 */
export function resolvePaymentsEnv(): StripeEnv {
  return process.env["STRIPE_LIVE_API_KEY"] ? "live" : "sandbox";
}

export function createStripeClient(env: StripeEnv): Stripe {
  return new Stripe(getStripeSecretKey(env), {
    apiVersion: "2026-03-25.dahlia",
    // Workers have no Node http stack, so Stripe must go through fetch.
    httpClient: Stripe.createFetchHttpClient(),
  });
}

/**
 * Automatic tax requires a head-office address on the Stripe account. Create the
 * session with it enabled, and retry without it when the account isn't set up —
 * otherwise session creation throws and the embedded checkout never opens.
 */
export async function createCheckoutSessionWithTaxFallback(
  stripe: Stripe,
  params: Stripe.Checkout.SessionCreateParams,
): Promise<Stripe.Checkout.Session> {
  try {
    return await stripe.checkout.sessions.create({
      ...params,
      automatic_tax: { enabled: true },
    });
  } catch (taxError) {
    if (!/automatic tax|valid head office/i.test(getStripeErrorMessage(taxError))) throw taxError;
    return await stripe.checkout.sessions.create(params);
  }
}

export function getStripeErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const stripeError = error as {
      message?: string;
      type?: string;
      code?: string;
      decline_code?: string;
      param?: string;
      requestId?: string;
      raw?: {
        message?: string;
        type?: string;
        code?: string;
        decline_code?: string;
        param?: string;
        requestId?: string;
      };
    };

    const message = stripeError.raw?.message ?? stripeError.message;
    if (message) {
      const details = [
        stripeError.raw?.type ?? stripeError.type,
        stripeError.raw?.code ?? stripeError.code,
        stripeError.raw?.decline_code ?? stripeError.decline_code,
        stripeError.raw?.param ?? stripeError.param,
        stripeError.raw?.requestId ?? stripeError.requestId,
      ].filter(Boolean);
      return details.length ? `${message} (${details.join(", ")})` : message;
    }
  }

  return "Stripe request failed";
}

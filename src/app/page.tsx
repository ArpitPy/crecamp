import LogoutButton from "@/components/auth/LogoutButton";
import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <h1>CRECAMP</h1>

      <p>
        Crecamp is an invite-only marketplace that connects creators with
        advertisers through structured campaigns and secure contracts.
      </p>

      <section>
        <h2>For Creators</h2>
        <p>
          Monetize your content through verified campaigns. No direct advertiser
          communication. Transparent payouts.
        </p>
        <Link href="/login">Creator Login</Link>
      </section>

      <section>
        <h2>For Advertisers</h2>
        <p>
          Run creator campaigns with full control, auditability, and fraud
          protection.
        </p>
        <Link href="/login">Advertiser Login</Link>
      </section>

      <section>
        <h2>Already have an invite?</h2>
        <Link href="/signup">Sign up with invite</Link>
      </section>

      <LogoutButton />
    </main>
  );
}

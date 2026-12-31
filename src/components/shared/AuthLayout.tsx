import { ReactNode } from "react";
import Image from "next/image";
import laughingDog from "@/assets/images/laughing-dog.jpg";

/** The pages with one account form: login, signup and passwords. */
const AuthLayout = ({ title, children }: { title: string; children: ReactNode }) => (
  <main className="mx-auto grid max-w-md gap-6 px-4 py-6 lg:min-h-[calc(100svh-65px)] lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-10">
    <div>
      <Image
        className="h-40 w-full rounded-lg object-cover object-[50%_57%] sm:h-52 lg:h-[26rem] lg:object-[50%_72%]"
        src={laughingDog}
        sizes="(min-width: 1024px) 480px, 100vw"
        loading="eager"
        alt="Two laughing dogs in tall grass"
      />
      <p className="mt-4 max-w-[40ch] text-lg text-muted">
        Share how you care for your pets, and get tips and stories from others.
      </p>
    </div>
    <div className="rounded-lg border border-line bg-white p-5 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
      {children}
    </div>
  </main>
);

export default AuthLayout;

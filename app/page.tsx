import { QrGenerator } from "@/components/QrGenerator";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col justify-center">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">
            Branded QR Studio
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold leading-tight text-gray-950 sm:text-5xl">
            Create a branded QR Code in seconds
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Enter your website link, upload your logo, and download a clean QR code ready for printing or sharing.
          </p>
        </div>

        <QrGenerator />

        <footer className="mt-8 text-center text-sm text-stone-500">
          by &lt;/&gt;{" "}
          <a
            href="https://wa.me/201035624486"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-gray-950 transition hover:text-amber-700 focus:outline-none focus:ring-4 focus:ring-amber-700/10"
          >
            mohamed bahgat
          </a>
        </footer>
      </section>
    </main>
  );
}

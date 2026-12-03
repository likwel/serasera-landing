import { Seo } from "@/components/Seo";
import { useState } from "react";

const CONTACT_EMAIL = "contact@serasera.net";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Contact Serasera – ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const fieldClass =
    "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring";

  return (
    <>
      <Seo
        title="Contact · Serasera"
        description="Une question, une suggestion ou un partenariat ? Contactez l’équipe Serasera."
        path="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Serasera",
          url: "https://serasera.net/contact",
          inLanguage: "fr",
        }}
      />

      <main className="container mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-4xl font-semibold tracking-tight">Contact</h1>
        <p className="mt-4 text-muted-foreground">
          Une question, une suggestion ou un partenariat ? Écrivez-nous à{" "}
          <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>{" "}
          ou utilisez le formulaire.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Nom
            </label>
            <input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
              autoComplete="name"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="message" className="text-sm font-medium">
              Message
            </label>
            <textarea
              id="message"
              required
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={fieldClass}
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-primary px-5 py-2.5 text-primary-foreground hover:opacity-90"
          >
            Envoyer
          </button>
        </form>
      </main>
    </>
  );
}
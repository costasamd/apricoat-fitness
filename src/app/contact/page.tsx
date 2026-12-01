import Link from "next/link"
import { contact, mailto } from "@/lib/contact"

const topics = [
  {
    title: "Coaching and plans",
    text: "Questions about getting a coach, changing your goals or updating your plan.",
    subject: "Coaching and plans enquiry",
  },
  {
    title: "Gear and stock",
    text: "Check availability, ask about an item in the Product Catalogue or arrange an order.",
    subject: "Gear and stock enquiry",
  },
  {
    title: "Account help",
    text: "Trouble logging in, or need to update the details on your account.",
    subject: "Account help",
  },
]

const faqs = [
  {
    question: "How do I get started with a coach?",
    answer:
      "Create your account, set your goals and experience level, and a coach will build a plan around them. You can follow your progress from your dashboard.",
  },
  {
    question: "How do I order gear?",
    answer:
      "Browse the Product Catalogue and check the stock badge on each item. Use the Ask about this item button or message us, and we will confirm availability and arrange your order.",
  },
  {
    question: "Can I change my goals or plan later?",
    answer:
      "Yes. Plans are built to be sustainable, so tell your coach when your goals change and they will update your plan to match.",
  },
  {
    question: "How quickly will you reply?",
    answer: `We aim to reply within ${contact.replyTime}. Messages sent outside opening hours are answered when we reopen.`,
  },
]

const cardClass = "rounded-lg border border-stone-200 bg-white p-6 shadow-sm"

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section aria-labelledby="contact-heading">
        <h1
          id="contact-heading"
          className="text-3xl font-bold text-emerald-950 sm:text-4xl"
        >
          Contact Us
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-stone-600">
          Questions about coaching, plans or gear? Our team is happy to help.
          Choose the topic that fits best, or reach us directly using the
          details below. We aim to reply within {contact.replyTime}.
        </p>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Direct details */}
        <section aria-labelledby="details-heading" className={cardClass}>
          <h2 id="details-heading" className="text-2xl font-bold text-emerald-950">
            Get in touch
          </h2>

          <dl className="mt-5 space-y-5">
            <div>
              <dt className="font-semibold text-emerald-950">Email</dt>
              <dd>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-stone-600 underline underline-offset-4 hover:text-amber-700"
                >
                  {contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-emerald-950">Phone</dt>
              <dd>
                <a
                  href={`tel:${contact.phoneHref}`}
                  className="text-stone-600 underline underline-offset-4 hover:text-amber-700"
                >
                  {contact.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-emerald-950">Visit us</dt>
              <dd>
                <address className="not-italic text-stone-600">
                  {contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </dd>
            </div>
          </dl>

          <h3 className="mt-8 font-semibold text-emerald-950">Opening hours</h3>
          <ul className="mt-2 divide-y divide-stone-200 text-sm">
            {contact.hours.map((row) => (
              <li key={row.days} className="flex justify-between gap-4 py-2">
                <span className="text-stone-700">{row.days}</span>
                <span className="text-stone-600">{row.time}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Topics */}
        <section aria-labelledby="topics-heading">
          <h2 id="topics-heading" className="text-2xl font-bold text-emerald-950">
            What can we help with?
          </h2>
          <ul className="mt-5 space-y-4">
            {topics.map((topic) => (
              <li key={topic.title} className={cardClass}>
                <h3 className="font-semibold text-emerald-950">{topic.title}</h3>
                <p className="mt-1 text-sm text-stone-600">{topic.text}</p>
                <a
                  href={mailto(topic.subject)}
                  className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-amber-700 px-4 py-2 font-semibold text-white hover:bg-amber-800"
                >
                  Email us about this
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mt-12">
        <h2 id="faq-heading" className="text-2xl font-bold text-emerald-950">
          Frequently asked questions
        </h2>
        <div className="mt-5 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {faqs.map((item) => (
            <details key={item.question} className="group p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-emerald-950">
                {item.question}
                <span
                  aria-hidden="true"
                  className="text-xl text-amber-700 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 text-stone-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-12 text-center">
        <p className="text-stone-600">Not a member yet?</p>
        <Link
          href="/login?mode=signup"
          className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-emerald-950 px-5 py-2 font-semibold text-emerald-950 hover:bg-emerald-950 hover:text-white"
        >
          Create an account
        </Link>
      </section>
    </main>
  )
}
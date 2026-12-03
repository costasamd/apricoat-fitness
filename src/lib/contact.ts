// Single place to edit Apricot Fitness Center's contact details.
// Swap these for your team's real details if you have them.

export const contact = {
    email: "hello@apricotfitness.com",
    phone: "+1 (555) 010-0199",
    phoneHref: "+15550100199",
    address: ["12 Fitness Avenue, Suite 4", "Springfield"],
    replyTime: "one business day",
    hours: [
        { days: "Monday to Friday", time: "6:00 AM to 8:00 PM" },
        { days: "Saturday", time: "8:00 AM to 4:00 PM" },
        { days: "Sunday", time: "Closed" },
    ],
}

export function mailto(subject: string) {
    return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`
}

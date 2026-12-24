// Opening hours are stored in ISO form so the structured data and the on-page
// text are generated from the same source (see the "hoursLines" filter).
const openingHours = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "13:00" },
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "14:00", closes: "17:30" },
  { days: ["Saturday"], opens: "10:00", closes: "12:30" },
];

const whatsappMessage =
  "Hello Everest World Lifts, I would like to ask about your elevator and escalator services.";

module.exports = {
  name: "Everest World Lifts",
  shortName: "Everest World Lifts",
  url: process.env.URL || "https://www.everestworldlifts.com",
  description:
    "Elevator, escalator, and moving walkway distribution, installation, maintenance, modernization, and consulting services in Nigeria.",
  gtmId: "GTM-W6P4857T",
  // Evaluated at build time, so rebuild at least once a year to keep dates current.
  currentYear: new Date().getFullYear(),
  incorporated: "June 2006",
  renamed: "February 2019",
  registrationNumber: "RC 1560172",
  originalRegistrationNumber: "RC 656022",
  address: "8 Bello Gaya Street, Lifecamp, Abuja, Nigeria",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Everest World Lifts Ltd, 8 Bello Gaya Street, Lifecamp, Abuja, Nigeria"),
  phone: "+234 701 202 0201",
  phoneHref: "+2347012020201",
  secondaryPhone: "+234 813 666 6766",
  secondaryPhoneHref: "+2348136666766",
  emergencyPhone: "+234 815 556 6609",
  emergencyPhoneHref: "+2348155566609",
  whatsapp: "+234 803 282 1277",
  // wa.me links need the number in full international format without the leading plus.
  whatsappHref: "2348032821277",
  whatsappMessage,
  email: "info@everestworldlifts.com",
  supportEmail: "support@everestworldlifts.com",
  deliveryArea: "We deliver nationwide",
  openingHours,
  hoursNote: "Public holidays excluded",
  // "sameAs" marks profiles that are verified canonical URLs for structured data.
  // The Facebook entry is still a share link, so it is left out until replaced.
  social: [
    { label: "Facebook", url: "https://www.facebook.com/share/1H2jNaAuse/" },
    {
      label: "Instagram",
      url: "https://www.instagram.com/everestworldliftsltd/",
      sameAs: true,
    },
  ],
  navigation: [
    { key: "home", label: "Home", url: "/" },
    { key: "about", label: "About", url: "/about/" },
    { key: "products", label: "Products", url: "/products/" },
    { key: "services", label: "Services", url: "/services/" },
    { key: "projects", label: "Projects", url: "/projects/" },
    { key: "blog", label: "Blog", url: "/blog/" },
    { key: "contact", label: "Contact", url: "/contact/" },
  ],
  companyNavigation: [
    { label: "Products", url: "/products/" },
    { label: "Services", url: "/services/" },
    { label: "About Us", url: "/about/" },
    { label: "Projects", url: "/projects/" },
    { label: "Careers", url: "/careers/" },
    { label: "Blog", url: "/blog/" },
    { label: "Contact Us", url: "/contact/" },
    { label: "FAQs", url: "/faq/" },
  ],
  policyNavigation: [
    { label: "Policies", url: "/policies/" },
    { label: "Privacy Policy", url: "/privacy/" },
    { label: "Terms & Conditions", url: "/terms/" },
  ],
};

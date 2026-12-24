// FAQ content, rendered both on the FAQ page and as FAQPage structured data.
// The commercial questions (cost, maintenance pricing, warranty, lifts installed by
// others) deliberately give no figures and make no promises. The business can
// sharpen those answers once it decides exactly what to publish.
const site = require("./site.js");

module.exports = [
  {
    q: "What vertical transportation products do you supply?",
    a: "We support passenger elevators, home elevators, freight and service lifts, bed elevators, platform lifts, panoramic elevators, car lifts, escalators, moving walkways, and other specialized solutions.",
  },
  {
    q: "Which brands do you supply?",
    a: 'We work with manufacturer partners including Shanghai Mitsubishi Elevator and Japan Fuji Elevator. You can download both product catalogues from our <a href="/products/">Products page</a>.',
  },
  {
    q: "Do you deliver and work outside Abuja?",
    a: "Yes. Everest World Lifts delivers nationwide and coordinates project requirements around each location.",
  },
  {
    q: "How much does an elevator cost in Nigeria?",
    a: 'There is no single price. Cost depends on the elevator type, capacity, number of floors, specification, site conditions, and logistics, so we quote each project individually. <a href="/contact/?subject=quote">Request a quote</a> with your project location, building type, number of floors, and expected use, and we will respond with a written quotation.',
  },
  {
    q: "How do I request a quote?",
    a: 'Use our <a href="/contact/?subject=quote">quote request form</a> and include the project location, building type, number of floors, expected use, and any available drawings or specifications. Our team will follow up for further details.',
  },
  {
    q: "What information should I prepare before contacting you?",
    a: "Useful information includes the project location, building use, number of floors or stops, expected capacity, available shaft dimensions, desired timeline, and whether the project is new construction, replacement, or modernization.",
  },
  {
    q: "How long does elevator installation take?",
    a: "Timelines depend on the elevator type, building readiness, product specification, logistics, and testing requirements. We provide a project-specific schedule after reviewing the scope and site conditions.",
  },
  {
    q: "Do you provide maintenance after installation?",
    a: 'Yes. We provide preventive maintenance, troubleshooting, repair support, and modernization services designed to protect safety, reliability, and uptime. <a href="/services/preventive-maintenance/">See our maintenance services</a>.',
  },
  {
    q: "How much does elevator maintenance cost?",
    a: "Maintenance pricing depends on the equipment type, the number of units, how heavily they are used, and the scope of cover agreed. We recommend a maintenance survey first, then confirm the scope and price in a written agreement.",
  },
  {
    q: "Do you service elevators that were installed by other companies?",
    a: "We assess existing equipment before recommending a maintenance plan, so that we only commit to support we can deliver. Contact us with the equipment details and our team will advise on what is available.",
  },
  {
    q: "Can you modernize an existing elevator?",
    a: "Yes. Depending on the existing system, modernization may include controls, drives, doors, safety features, cabin finishes, and other components. A site assessment is required before recommendations can be made.",
  },
  {
    q: "Do your elevators come with a warranty?",
    a: "Warranty terms are stated in the written quotation and agreement for each project. Ask our team to explain the coverage that applies to your equipment.",
  },
  {
    q: "Do you provide emergency support?",
    a: `24/7 emergency support is available for existing customers. Call <a href="tel:${site.emergencyPhoneHref}">${site.emergencyPhone}</a>.`,
  },
  {
    q: "How long has Everest World Lifts been operating?",
    a: `The company was originally incorporated as Everest Elevators Ltd in ${site.incorporated} and changed its name to Everest World Lifts Ltd in ${site.renamed}. Managing Director and Chief Engineer Mr. George Naim has worked in the elevator industry since 1985.`,
  },
];

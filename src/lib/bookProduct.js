export const RETURN_DAYS = 7; // TODO: must match your Refund Policy page

// Put these files in /public/book/ and delete any entry you don't have yet.
export const gallery = [
  { type: "image", src: "/book/main.webp", alt: "AI for Students book, front cover" },
  { type: "image", src: "/book/1.webp", alt: "AI for Students book, back cover" },
  { type: "image", src: "/book/3.webp", alt: "Inside the book: a hands-on activity page" },
  { type: "image", src: "/book/4.webp", alt: "A student reading the book" },
  { type: "image", src: "/book/5.webp", alt: "A student reading the book" },
  { type: "image", src: "/book/6.webp", alt: "A student reading the book" },
  { type: "image", src: "/book/7.webp", alt: "A student reading the book" },
  { type: "image", src: "/book/amazon-listingAI.webp", alt: "A student reading the book" },
  // Self-hosted video (MP4):
  // { type: "video", src: "/book/vdo.mp4", poster: "/book/1.png", alt: "Video: flip through the book" },
  // Or a YouTube video instead (needs a CSP change, see below):
  // { type: "youtube", id: "YOUTUBE_VIDEO_ID", alt: "Video: inside the book" },
];

export const stats = [
  { value: "8", label: "Chapters" },
  { value: "40+", label: "Hands-on activities" },
  { value: "100", label: "Pages of learning" },
  { value: "4–9", label: "Class level" },
];

export const learnings = [
  "What AI is and how it shows up in daily life",
  "How to ask better questions and write clear prompts",
  "Using AI to understand school subjects",
  "Spotting wrong or biased answers",
  "Privacy and what not to share",
  "Creative challenges and mini projects",
  "Thinking about future skills and opportunities",
];

// Empty values are hidden automatically. Fill in what is true for your book.
export const specs = [
  ["Title", "AI for Students"],
  ["Suitable for", "Class 4–9"],
  ["Chapters", "8"],
  ["Activities", "40+"],
  ["Pages", "100"],
  ["Coding required", "None"],
  ["Language", ""],
  ["Format", ""],
  ["Publisher", ""],
  ["ISBN", ""],
  ["Dimensions", ""],
  ["Weight", ""],
];

export const policies = [
  {
    title: "Shipping and delivery",
    body: "Free shipping across India. Orders are delivered in 4–5 working days. You will get a confirmation email right after payment, and another with a tracking ID when your book ships. Delivery times are estimates and can vary by location.",
  },
  {
    title: "Easy returns",
    body: `If your book arrives damaged, defective or incorrect, contact us within ${RETURN_DAYS} days of delivery and we will replace it or refund you.`,
  },
  {
    title: "Refunds",
    body: "Approved refunds go back to your original payment method. Your bank may take a few days to show the credit.",
  },
];

export const faqs = [
  {
    q: "Which class is this book for?",
    a: "It is written for students in Class 4 to 9 and starts from the basics, so no earlier AI knowledge is needed.",
  },
  {
    q: "Does my child need to know coding?",
    a: "No. The activities are designed so that no coding is required.",
  },
  {
    q: "Is the book included with the live course?",
    a: "Yes. The complete book comes free with enrollment in our 4-week live course.",
  },
  {
    q: "Can I buy it on Amazon instead?",
    a: "Yes. You can order directly from us with free shipping, or use the Amazon link on this page.",
  },
  {
    q: "What if the book arrives damaged?",
    a: "Contact us within the return window and we will replace it or refund you. See Returns above.",
  },
];
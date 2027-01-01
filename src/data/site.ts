// This file ships to browsers. Use public details only.
export const site = {
  name: "Paper Trail",
  language: "en",
  description: "Field notes and small editions by Mira Vale, an illustrator and printmaker.",
  posts: "Notes on drawing, printing and the things I notice on foot.",
  projects: "Small editions, illustrated maps and experiments on paper.",
  // Set a newsletter URL to replace the built-in feed. Leave empty for RSS.
  newsletter: ""
};

export const profile = {
  name: "Mira Vale",
  role: "Illustrator & printmaker",
  avatar: "/images/avatar.svg",
  bio: "I draw the streets, shops and river paths I pass on foot.",
  intro: "This is my open sketchbook, with notes from daily walks, pocket maps and small print editions.",
  email: ""
};

// Empty URLs show inactive demo buttons. Remove a row to hide it.
export const socialLinks: { name: string; href: string }[] = [
  { name: "GitHub", href: "" },
  { name: "LinkedIn", href: "" }
];

type AboutSection = {
  title: string;
  text?: string;
  items?: { label: string; value: string }[];
};

export const about: { title: string; intro: string; sections: AboutSection[] } = {
  title: "About Me",
  intro: "I’m Mira. Most mornings I take the long way to the print studio. I bring a pencil, a folded sheet of paper and just enough time to get distracted by a shop sign or a patch of sun.",
  sections: [
    {
      title: "In the studio",
      text: "I turn those quick drawings into pocket maps and two-colour prints. I like making things that fit inside an envelope.",
      items: [
        { label: "Drawing", value: "Brush pen, graphite and tracing paper" },
        { label: "Printing", value: "Linocut and two-colour risograph" },
        { label: "Collecting", value: "Market receipts and hand-painted lettering" },
        { label: "Learning", value: "How to bind a book that opens flat" }
      ]
    },
    {
      title: "On my desk",
      text: "A box of citrus labels, a stack of blue proofs and the first few pages of a walking guide to the river. I’m testing the route with friends and collecting their handwritten corrections for the next edition."
    }
  ]
};

export type NavItem = {
  href: string;
  label: string;
  color: string;
  /** Short status-bar hint when this page is active. */
  status: string;
};

/** The AOL-style toolbar — each button is a real page. */
export const NAV: NavItem[] = [
  { href: "/", label: "Window", color: "#ff4fb8", status: "Wishlist window" },
  { href: "/stores", label: "Stores", color: "#8fd3ff", status: "Store directory" },
  { href: "/notes", label: "Notes", color: "#c6ff5c", status: "Shopping notes" },
  { href: "/budget", label: "Budget", color: "#e8c76a", status: "Budget tracker" },
  { href: "/stars", label: "Stars", color: "#b88bff", status: "Starred items" },
  { href: "/surprise", label: "Surprise", color: "#ff9a5c", status: "Pick for me" },
  { href: "/look", label: "Look", color: "#ffb8e8", status: "Colors & display style" },
  { href: "/export", label: "Export", color: "#5cffd9", status: "Export & share" },
  { href: "/help", label: "Help", color: "#ff5c5c", status: "How to use wsshlist" },
];

import "./globals.css";
export const metadata = {
  title: "Cochrane Library Reviews",
  description: "Scrollable list with topic autosuggest",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

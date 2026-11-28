/** Root layout intentionally renders only children —
 *  each route branch ([locale], admin) provides its own <html>/<body>. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

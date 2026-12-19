export { generateMetadata, RootLayout as default, viewport } from "@/_app";

// The locale cookie sets every page, <html lang> included: there is no static
// shell to prerender, so pages render per request.
export const instant = false;

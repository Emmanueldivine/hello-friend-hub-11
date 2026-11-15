import { createFileRoute } from "@tanstack/react-router";
import gptCss from "@/gpt-preview/styles.css?url";
// @ts-expect-error JSX preview module from ChatGPT export
import GptApp from "@/gpt-preview/App.jsx";

export const Route = createFileRoute("/gpt-preview")({
  head: () => ({
    meta: [
      { title: "Unieveryhelp — ChatGPT Design Preview" },
      { name: "description", content: "Preview of the ChatGPT React version of the Unieveryhelp student portal." },
      { property: "og:title", content: "Unieveryhelp — ChatGPT Design Preview" },
      { property: "og:description", content: "Preview of the ChatGPT React student portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "stylesheet", href: gptCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" },
    ],
  }),
  component: () => <GptApp />,
});

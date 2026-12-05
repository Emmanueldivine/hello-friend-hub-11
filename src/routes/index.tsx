import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error User-provided React JSX is mounted as the main student experience.
import ClaudeApp from "@/claude-preview/App.jsx";
import { ClaudeBackendProvider } from "@/claude-preview/lib/backend.jsx";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Unieveryhelp — Assignment & Project Help for Students" },
      {
        name: "description",
        content:
          "Unieveryhelp is a student marketplace for assignment, project and academic support — post your work, get matched, and track delivery.",
      },
      { property: "og:title", content: "Unieveryhelp — Assignment & Project Help" },
      {
        property: "og:description",
        content: "Student marketplace for assignment, project and academic support.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentApp,
});

function StudentApp() {
  return (
    <ClaudeBackendProvider>
      <ClaudeApp />
    </ClaudeBackendProvider>
  );
}

import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import appCss from "../styles/app.css?url";
import { UserProvider } from "../lib/user-context";
import { DogProvider } from "../lib/dog-context";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Has the Dog Pooped?" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <UserProvider>
          <DogProvider>
            <Outlet />
          </DogProvider>
        </UserProvider>
        <Scripts />
      </body>
    </html>
  );
}

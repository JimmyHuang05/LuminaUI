import routes from "./routes.json";

export function pageHref(route: string) {
  if (location.protocol !== "file:") return route;
  const url = new URL(route, "https://preview.invalid");
  const page = routes[url.pathname as keyof typeof routes];
  return page ? page + url.search + url.hash : route;
}

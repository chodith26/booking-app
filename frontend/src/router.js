import { useEffect, useState } from "react";

const routes = [
  { pattern: "/", page: "Resources" },
  { pattern: "/login", page: "Login" },
  { pattern: "/register", page: "Register" },
  { pattern: "/resources/:id", page: "ResourceDetail" },
  { pattern: "/my-bookings", page: "MyBookings" },
  { pattern: "/admin", page: "Admin" },
];

export function matchRoute(path) {
  const pathParts = path.split("/").filter(Boolean);

  for (const route of routes) {
    const patternParts = route.pattern.split("/").filter(Boolean);

    if (pathParts.length !== patternParts.length) continue;

    const params = {};
    let matched = true;

    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(":")) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        matched = false;
        break;
      }
    }

    if (matched) {
      return { page: route.page, params };
    }
  }

  return { page: "NotFound", params: {} };
}

export function useRoute() {
  const [hash, setHash] = useState(window.location.hash.slice(1) || "/");

  useEffect(() => {
    const handler = () => setHash(window.location.hash.slice(1) || "/");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  const [path, rawQuery = ""] = hash.split("?");
  const cleanPath = path || "/";
  const { page, params } = matchRoute(cleanPath);

  return {
    path: cleanPath,
    page,
    params,
    query: new URLSearchParams(rawQuery),
  };
}

export function navigate(path) {
  window.location.hash = path.startsWith("/") ? `#${path}` : `#/${path}`;
}
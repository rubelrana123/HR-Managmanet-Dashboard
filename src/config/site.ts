export const siteConfig = {
  name: "RootTop HR",
  description: "RootTop HR Management dashboard",
  supportLine: "For any support, please contact the RootTop HR team.",
} as const;

export const routes = {
  home: "/",
  login: "/login",
  employees: "/employee/list",
} as const;

/** Cookie the backend sets on login; middleware uses it to gate pages. */
export const AUTH_COOKIE = "accessToken";

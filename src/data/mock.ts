import type { AuthType } from "../components/request/AuthPanel";
import type { KeyValue } from "../components/request/KeyValueTable";

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface SavedData {
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  body: string;
  authType: AuthType;
  token: string;
}
export interface SavedRequest {
  id: string;
  name: string;
  method: Method;
  data?: SavedData; // set when saved from the app; seed requests use savedUrls instead
}
export interface Folder {
  id: string;
  name: string;
  requests: SavedRequest[];
}
export interface Collection {
  id: string;
  name: string;
  folders: Folder[];
}

export const collections: Collection[] = [
  {
    id: "c1",
    name: "Payments API",
    folders: [
      {
        id: "f1",
        name: "Customers",
        requests: [
          { id: "r1", name: "List customers", method: "GET" },
          { id: "r2", name: "Create customer", method: "POST" },
          { id: "r3", name: "Update customer", method: "PATCH" },
        ],
      },
      {
        id: "f2",
        name: "Invoices",
        requests: [
          { id: "r4", name: "Get invoice", method: "GET" },
          { id: "r5", name: "Replace invoice", method: "PUT" },
          { id: "r6", name: "Delete invoice", method: "DELETE" },
        ],
      },
    ],
  },
  {
    id: "c2",
    name: "Auth Service",
    folders: [
      {
        id: "f3",
        name: "Sessions",
        requests: [
          { id: "r7", name: "Login", method: "POST" },
          { id: "r8", name: "Refresh token", method: "POST" },
        ],
      },
    ],
  },
];

export const environments = ["Production", "Staging", "Local"];

// Variables per environment, used as {{baseUrl}} / {{access_token}} in URLs and auth
export const envVars: Record<string, Record<string, string>> = {
  Production: {
    baseUrl: "https://jsonplaceholder.typicode.com",
    access_token: "prod_9f3a1c",
  },
  Staging: { baseUrl: "https://httpbin.org", access_token: "stg_71b2de" },
  Local: { baseUrl: "http://localhost:3000", access_token: "" },
};

export const savedUrls: Record<string, string> = {
  r1: "{{baseUrl}}/users",
  r2: "{{baseUrl}}/posts",
  r3: "{{baseUrl}}/posts/1",
  r4: "{{baseUrl}}/posts/1",
  r5: "{{baseUrl}}/posts/1",
  r6: "{{baseUrl}}/posts/1",
  r7: "{{baseUrl}}/anything",
  r8: "{{baseUrl}}/anything",
};

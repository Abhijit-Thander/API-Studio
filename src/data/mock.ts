export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface SavedRequest {
  id: string;
  name: string;
  method: Method;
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

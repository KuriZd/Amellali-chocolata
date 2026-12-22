/**
 * Catálogo RBAC (MASTER_PROMPT §16). Fuente única para el seed, la autorización del backend y la UI.
 * Formato de permiso: "<recurso>:<acción>".
 */
export const ACTIONS = ["read", "create", "update", "deactivate", "approve", "export", "view_costs", "view_profit", "adjust"] as const;
export type Action = (typeof ACTIONS)[number];

export const RESOURCES = {
  dashboard: ["read"],
  orders: ["read", "create", "update", "deactivate", "approve", "export", "view_costs", "view_profit"],
  quotations: ["read", "create", "update", "deactivate", "approve", "export", "view_costs", "view_profit"],
  customers: ["read", "create", "update", "deactivate", "export"],
  payments: ["read", "create", "update", "approve", "export"],
  products: ["read", "create", "update", "deactivate", "approve", "export", "view_costs", "view_profit"],
  categories: ["read", "create", "update", "deactivate"],
  recipes: ["read", "create", "update", "deactivate", "approve", "view_costs"],
  production: ["read", "create", "update", "approve", "view_costs"],
  inventory: ["read", "create", "update", "deactivate", "export", "view_costs", "adjust"],
  suppliers: ["read", "create", "update", "deactivate", "export"],
  purchases: ["read", "create", "update", "approve", "export", "view_costs"],
  waste: ["read", "create", "export", "view_costs"],
  deliveries: ["read", "update"],
  communication: ["read", "create", "update"],
  automations: ["read", "create", "update", "deactivate", "approve"],
  reports: ["read", "export", "view_costs", "view_profit"],
  settings: ["read", "update"],
  users: ["read", "create", "update", "deactivate"],
  integrations: ["read", "update"],
  audit: ["read", "export"],
} as const satisfies Record<string, readonly Action[]>;

export type Resource = keyof typeof RESOURCES;
export type PermissionKey = { [R in Resource]: `${R}:${(typeof RESOURCES)[R][number]}` }[Resource];

export const ALL_PERMISSIONS: readonly PermissionKey[] = (Object.entries(RESOURCES) as [Resource, readonly Action[]][]).flatMap(
  ([resource, actions]) => actions.map((action) => `${resource}:${action}` as PermissionKey),
);

function all(resource: Resource): PermissionKey[] {
  return RESOURCES[resource].map((a) => `${resource}:${a}` as PermissionKey);
}

function only(resource: Resource, actions: readonly Action[]): PermissionKey[] {
  const allowed = RESOURCES[resource] as readonly Action[];
  return actions.filter((a) => allowed.includes(a)).map((a) => `${resource}:${a}` as PermissionKey);
}

export const ROLE_KEYS = ["admin", "manager", "customer_service", "production", "warehouse", "delivery"] as const;
export type RoleKey = (typeof ROLE_KEYS)[number];

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: readonly PermissionKey[];
}

export const ROLE_DEFINITIONS: Record<RoleKey, RoleDefinition> = {
  admin: { name: "Administrador", description: "Acceso completo", permissions: ALL_PERMISSIONS },
  manager: {
    name: "Gerencia",
    description: "Indicadores, reportes, productos, inventarios, precios, producción y compras",
    permissions: [
      "dashboard:read",
      ...all("reports"),
      ...all("products"),
      ...all("categories"),
      ...all("recipes"),
      ...all("production"),
      ...all("inventory"),
      ...all("suppliers"),
      ...all("purchases"),
      ...all("waste"),
      ...only("orders", ["read", "export", "view_costs", "view_profit"]),
      ...only("quotations", ["read", "approve", "view_costs", "view_profit"]),
      ...only("customers", ["read"]),
      ...only("payments", ["read", "export"]),
    ],
  },
  customer_service: {
    name: "Atención al cliente",
    description: "Clientes, pedidos, cotizaciones, conversaciones y seguimiento",
    permissions: [
      "dashboard:read",
      ...only("customers", ["read", "create", "update"]),
      ...only("orders", ["read", "create", "update"]),
      ...only("quotations", ["read", "create", "update"]),
      ...only("payments", ["read", "create"]),
      ...all("communication"),
      ...only("products", ["read"]),
      ...only("deliveries", ["read"]),
    ],
  },
  production: {
    name: "Producción",
    description: "Órdenes de producción, recetas, consumos, mermas y calendario",
    permissions: [
      "dashboard:read",
      ...only("production", ["read", "create", "update"]),
      ...only("recipes", ["read"]),
      ...only("inventory", ["read"]),
      ...only("waste", ["read", "create"]),
      ...only("orders", ["read"]),
      ...only("products", ["read"]),
    ],
  },
  warehouse: {
    name: "Almacén",
    description: "Inventario, proveedores, compras, recepciones, lotes y ajustes autorizados",
    permissions: [
      "dashboard:read",
      ...only("inventory", ["read", "create", "update", "deactivate", "export", "view_costs", "adjust"]),
      ...only("suppliers", ["read", "create", "update"]),
      ...only("purchases", ["read", "create", "update", "view_costs"]),
      ...only("waste", ["read", "create"]),
    ],
  },
  delivery: {
    name: "Reparto",
    description: "Pedidos asignados, datos de entrega y actualización de estados permitidos",
    permissions: [...only("deliveries", ["read", "update"])],
  },
};

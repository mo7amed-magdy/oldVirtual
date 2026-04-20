import { routeGetClients, routeGetClientById, routeCreateClient, routeUpdateClient, routeDeleteClient } from "./client-routes.js";
import { routeGetClientBudgets, routeCreateClientBudget, routeUpdateClientBudget, routeDeleteClientBudget } from "./budget-routes.js";
import { routeGetClientInvoicing, routeCreateClientInvoicing, routeUpdateClientInvoicing } from "./invoicing-routes.js";

export async function routeClients(req, res, url, db, origin) {
  const path = url.pathname;
  const method = req.method;

  // Client routes
  if (path === "/api/clients" && method === "GET") {
    return routeGetClients(req, res, url, db, origin);
  }
  
  if (path === "/api/clients" && method === "POST") {
    return routeCreateClient(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/clients/") && method === "GET") {
    const id = path.slice("/api/clients/".length);
    if (!id.includes("/")) {
      return routeGetClientById(req, res, url, db, origin, id);
    }
  }
  
  if (path.startsWith("/api/clients/") && method === "PUT") {
    const id = path.slice("/api/clients/".length);
    if (!id.includes("/")) {
      return routeUpdateClient(req, res, url, db, origin, id);
    }
  }
  
  if (path.startsWith("/api/clients/") && method === "DELETE") {
    const id = path.slice("/api/clients/".length);
    if (!id.includes("/")) {
      return routeDeleteClient(req, res, url, db, origin, id);
    }
  }

  // Budget routes
  if (path === "/api/client-budgets" && method === "GET") {
    return routeGetClientBudgets(req, res, url, db, origin);
  }
  
  if (path === "/api/client-budgets" && method === "POST") {
    return routeCreateClientBudget(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/client-budgets/") && method === "PUT") {
    const id = path.slice("/api/client-budgets/".length);
    return routeUpdateClientBudget(req, res, url, db, origin, id);
  }
  
  if (path.startsWith("/api/client-budgets/") && method === "DELETE") {
    const id = path.slice("/api/client-budgets/".length);
    return routeDeleteClientBudget(req, res, url, db, origin, id);
  }

  // Invoicing routes
  if (path === "/api/client-invoicing" && method === "GET") {
    return routeGetClientInvoicing(req, res, url, db, origin);
  }
  
  if (path === "/api/client-invoicing" && method === "POST") {
    return routeCreateClientInvoicing(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/client-invoicing/") && method === "PUT") {
    const id = path.slice("/api/client-invoicing/".length);
    return routeUpdateClientInvoicing(req, res, url, db, origin, id);
  }

  return false;
}

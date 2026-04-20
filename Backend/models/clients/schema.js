/**
 * Client Schema Definitions
 */

export const clientsSchema = {
  id: 'string',
  member_id: 'string',
  name: 'string',
  street_address: 'string',
  city: 'string',
  state: 'string',
  zip: 'string',
  country: 'string',
  phone_number: 'string',
  email_addresses: 'string',
  created_by: 'string',
  updated_by: 'string',
  created_at: 'timestamp',
  updated_at: 'timestamp',
};

export const clientBudgetsSchema = {
  id: 'string',
  client_id: 'string',
  type: 'string',
  based_on: 'string',
  cost: 'number',
  notify_at_pct: 'number',
  resets: 'string',
  start_date: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
  created_at: 'timestamp',
  updated_at: 'timestamp',
};

export const clientInvoicingSchema = {
  id: 'string',
  client_id: 'string',
  custom_for_client: 'boolean',
  notes: 'string',
  net_terms_days: 'number',
  tax_rate: 'number',
  auto_invoicing: 'boolean',
  auto_invoice_amount_based_on: 'string',
  auto_invoice_frequency: 'string',
  auto_invoice_delay_days: 'number',
  auto_invoice_reminder_days: 'number',
  auto_invoice_line_items: 'string',
  include_non_billable_time: 'boolean',
  include_expenses: 'boolean',
  created_by: 'string',
  updated_by: 'string',
  created_at: 'timestamp',
  updated_at: 'timestamp',
};

export const clientProjectsSchema = {
  id: 'string',
  client_id: 'string',
  project_id: 'string',
  assigned_by: 'string',
  assigned_at: 'timestamp',
};

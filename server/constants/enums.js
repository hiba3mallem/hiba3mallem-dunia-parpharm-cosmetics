/**
 * ============================================================
 *  DUNIA PARPHARM — Central Enum Constants
 *  All status/type values used across models & controllers
 * ============================================================
 */

// User roles
const ROLES = {
  CLIENT: 'client',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

// Order lifecycle statuses
const ORDER_STATUS = {
  PENDING: 'pending',       // Just placed, awaiting admin confirmation
  CONFIRMED: 'confirmed',   // Admin confirmed, loyalty points earned here
  PROCESSING: 'processing', // Being prepared
  SHIPPED: 'shipped',       // Handed to delivery
  DELIVERED: 'delivered',   // Customer received
  CANCELLED: 'cancelled',   // Cancelled before shipping
  REFUNDED: 'refunded',     // Refund processed
};

// Payment statuses
const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

// Payment methods
const PAYMENT_METHOD = {
  CASH_ON_DELIVERY: 'cash_on_delivery', // Primary
  CREDIT_CARD: 'credit_card',           // Display only
  BANK_TRANSFER: 'bank_transfer',       // Display only
  MOBILE_PAYMENT: 'mobile_payment',     // Display only (e.g. CCP BaridiMob)
};

// Delivery statuses
const DELIVERY_STATUS = {
  PENDING: 'pending',       // Order confirmed, delivery not yet assigned
  ASSIGNED: 'assigned',     // Agent assigned
  PICKED_UP: 'picked_up',   // Agent has the parcel
  IN_TRANSIT: 'in_transit', // On the way
  DELIVERED: 'delivered',   // Successfully delivered
  FAILED: 'failed',         // Delivery attempt failed
  RETURNED: 'returned',     // Returned to warehouse
};

// Document types generated for each order
const INVOICE_TYPE = {
  BC: 'BC',           // Bon de Commande (Purchase Order)
  BL: 'BL',           // Bon de Livraison (Delivery Note)
  FACTURE: 'FACTURE', // Invoice / Facture
};

// Loyalty transaction types
const LOYALTY_TYPE = {
  EARN: 'EARN',     // Points earned on order
  REDEEM: 'REDEEM', // Points used at checkout
  ADJUST: 'ADJUST', // Manual admin adjustment
  EXPIRE: 'EXPIRE', // Points expired
};

// Supported UI languages
const LANGUAGE = {
  FR: 'fr',
  EN: 'en',
};

module.exports = {
  ROLES,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  DELIVERY_STATUS,
  INVOICE_TYPE,
  LOYALTY_TYPE,
  LANGUAGE,
};

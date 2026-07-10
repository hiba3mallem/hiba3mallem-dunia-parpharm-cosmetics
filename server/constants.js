// Shared application constants

const ROLES = {
  CLIENT: 'client',
  ADMIN: 'admin',
  RESPONSABLE_DE_STOCK: 'Responsable de stock',
  GESTIONNAIRE_COMMANDES: 'Gestionnaire commandes',
  COMPTABILITE: 'Comptabilité',
  RESPONSABLE_DES_AVIS: 'Responsable des avis',
};

const ORDER_STATUS = {
  PENDING: 'pending',       // Just placed, awaiting admin confirmation
  CONFIRMED: 'confirmed',   // Admin confirmed, loyalty points earned here
  PROCESSING: 'processing', // Being prepared
  SHIPPED: 'shipped',       // Handed to delivery
  DELIVERED: 'delivered',   // Customer received
  CANCELLED: 'cancelled',   // Cancelled before shipping
  REFUNDED: 'refunded'      // Refund processed
};

const DELIVERY_STATUS = {
  PENDING: 'pending',       // Order confirmed, delivery not yet assigned
  ASSIGNED: 'assigned',     // Agent assigned
  PICKED_UP: 'picked_up',   // Agent has the parcel
  IN_TRANSIT: 'in_transit', // On the way
  DELIVERED: 'delivered',   // Successfully delivered
  FAILED: 'failed',         // Delivery attempt failed
  RETURNED: 'returned'      // Returned to warehouse
};

const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  VIEW: 'VIEW',
  EXPORT: 'EXPORT',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  ASSIGN_ROLE: 'ASSIGN_ROLE',
  CHANGE_PERMISSION: 'CHANGE_PERMISSION',
  BAN_USER: 'BAN_USER',
  UNBAN_USER: 'UNBAN_USER',
  CREATE_ORDER: 'CREATE_ORDER',
  UPDATE_ORDER: 'UPDATE_ORDER',
  CANCEL_ORDER: 'CANCEL_ORDER',
  CREATE_PRODUCT: 'CREATE_PRODUCT',
  UPDATE_PRODUCT: 'UPDATE_PRODUCT',
  DELETE_PRODUCT: 'DELETE_PRODUCT',
  GENERATE_REPORT: 'GENERATE_REPORT',
  DOWNLOAD_REPORT: 'DOWNLOAD_REPORT'
};

const AUDIT_RESOURCES = {
  USER: 'USER',
  PRODUCT: 'PRODUCT',
  ORDER: 'ORDER',
  REVIEW: 'REVIEW',
  FAVORITE: 'FAVORITE',
  PERMISSION: 'PERMISSION',
  ROLE: 'ROLE',
  REPORT: 'REPORT',
  SETTING: 'SETTING',
  PAYMENT: 'PAYMENT',
  DELIVERY: 'DELIVERY'
};

module.exports = {
  ROLES,
  ORDER_STATUS,
  DELIVERY_STATUS,
  AUDIT_ACTIONS,
  AUDIT_RESOURCES
};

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

module.exports = {
  ROLES,
  ORDER_STATUS,
  DELIVERY_STATUS
};

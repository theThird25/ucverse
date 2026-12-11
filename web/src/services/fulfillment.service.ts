
import { apiRequest } from "@/services/api.service";

import type {
  Fulfillment,
  PickupScheduleRequest,
  DeliveryDispatchRequest,
  FulfillmentConfirmationRequest,
} from "@/types/fulfillment.types";

function adminEndpoint(orderId: string) {

  return `/admin/orders/${encodeURIComponent(orderId)}/fulfillment`;
}

export const fulfillmentService = {

  async getFulfillment(
    orderId: string
  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(
      `/orders/${encodeURIComponent(orderId)}/fulfillment`
    );
  },

  async getAdminFulfillment(
    orderId: string
  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(
      adminEndpoint(orderId)
    );
  },

  async schedulePickup(

    orderId: string,

    data: PickupScheduleRequest

  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(

      `${adminEndpoint(orderId)}/schedule-pickup`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async dispatchDelivery(

    orderId: string,

    data: DeliveryDispatchRequest

  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(

      `${adminEndpoint(orderId)}/dispatch`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async confirmFulfillment(

    orderId: string,

    data: FulfillmentConfirmationRequest

  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(

      `${adminEndpoint(orderId)}/confirm`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async regeneratePickupCode(
    orderId: string
  ): Promise<Fulfillment> {

    return apiRequest<Fulfillment>(

      `${adminEndpoint(orderId)}/regenerate-code`,

      {
        method: "POST",
      }
    );
  },
};

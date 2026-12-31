/** Business phone and address shown across the site. Change them here only. */
export const PHONE_DISPLAY = "+94 75 555 0370";
export const PHONE_E164 = "+94755550370";
export const PHONE_HREF = `tel:${PHONE_E164}`;

/** Same number for WhatsApp links, which take digits only */
export const WHATSAPP_NUMBER = PHONE_E164.slice(1);

export const ADDRESS = {
  street: "15/24 Reservoir Road",
  city: "Kandy",
  region: "Central Province",
  countryCode: "LK",
} as const;
export const ADDRESS_DISPLAY = `${ADDRESS.street}, ${ADDRESS.city}, Sri Lanka`;

export const EMAIL = "hello@ceylonittours.com";

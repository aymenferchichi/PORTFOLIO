// The site is fully static. Contact messages go through Web3Forms, which
// emails them to the owner. The access key is public by design: it only
// lets someone send a message to that inbox.
export const CONTACT_ENDPOINT = "https://api.web3forms.com/submit";
export const CONTACT_ACCESS_KEY = "7843b128-2c3a-4476-a701-2c6066d23d05";
export const CONTACT_TIMEOUT_MS = 15000;

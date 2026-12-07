import { profile } from "../data/profile";

// The site is fully static. Contact messages go through FormSubmit, which
// emails them to the address shown on the site; no backend is needed.
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${profile.email}`;

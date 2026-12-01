import { STORAGE_KEYS } from "@/lib/storage-keys";

const KEYS = [STORAGE_KEYS.cookieConsent, STORAGE_KEYS.cookieConsent.replace(/^govita-/, "alimkhanov-")];

/** Runs in <head> before the first paint: marks <html data-consented> when the visitor already answered the cookie bar. */
export const CONSENT_HEAD_SCRIPT = `try{var k=${JSON.stringify(KEYS)};for(var i=0;i<k.length;i++){var v=localStorage.getItem(k[i]);if(v==="granted"||v==="denied"||v==="1"){document.documentElement.setAttribute("data-consented","");break}}}catch(e){}`;

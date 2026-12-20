// Paste your Firebase web config here (Firebase console > Project settings > Your apps).
// These values are not secrets: access is controlled by firestore.rules and the staff list.
// Leave firebase as null to run on this device only, with demo data or a schedule you start yourself.
window.FIELD_HUB = {
  firebase: null,
  signIn: "microsoft",          // "microsoft" or "google"
  microsoftTenant: ""           // your company's Microsoft tenant ID (required for "microsoft")
};

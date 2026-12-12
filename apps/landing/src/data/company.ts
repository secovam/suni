const ADDRESS = [
  "Clz. San Juan de Aragón No. 544, Edif. Maracaibo Int. 504",
  "Col. DM Nacional, CP 07450",
  "Ciudad de México, México",
];

export const COMPANY = {
  name: "SUNI",
  legalName:
    "Suministros nacionales, internacionales y de servicios S.A. de C.V.",
  // The Wix site lists these under the old "01 (55)" long-distance prefix, so all are CDMX numbers.
  phones: [
    { display: "(55) 3628 5787", tel: "+525536285787" },
    { display: "(55) 5367 3678", tel: "+525553673678" },
    { display: "(55) 2227 2412", tel: "+525522272412" },
    { display: "(55) 2227 3529", tel: "+525522273529" },
  ],
  address: ADDRESS,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS.join(", "))}`,
  facebookUrl: "https://www.facebook.com/sunimexico/",
} as const;

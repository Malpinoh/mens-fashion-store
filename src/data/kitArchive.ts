export type KitType = "Home" | "Away" | "Third" | "Goalkeeper";
export type KitArchiveRecord = {
  id: string;
  club: string;
  league: string;
  season: "2025/26";
  kitType: KitType;
  manufacturer: string | null;
  manufacturerSource: string | null;
  shirtSponsor: string | null;
  frontImage: string | null;
  backImage: string | null;
  frontImageStatus: "pending" | "published";
  backImageStatus: "pending" | "published";
  imageRightsStatus: "not-cleared" | "reference-only" | "cleared";
};

// This is a catalogue index, not a claim that every kit or image is available.
// Front-image references are populated where the current catalogue already has a source image. These are reference-only until JM980 clears reuse rights.
const clubRows: Array<[string, string, string | null, string | null]> = [
  ["Arsenal FC", "Premier League", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Manchester United", "Premier League", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Chelsea FC", "Premier League", "Nike", "https://www.footballkitarchive.com/nike-kits-2025-26-b726/"],
  ["Liverpool FC", "Premier League", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Manchester City", "Premier League", "Puma", "https://www.footballkitarchive.com/puma-kits-2025-26-b846/"],
  ["Tottenham Hotspur", "Premier League", "Nike", "https://www.footballkitarchive.com/nike-kits-2025-26-b726/"],
  ["Aston Villa", "Premier League", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["FC Barcelona", "La Liga", "Nike", "https://www.footballkitarchive.com/nike-kits-2025-26-b726/"],
  ["Real Madrid", "La Liga", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Atlético de Madrid", "La Liga", null, null],
  ["Juventus FC", "Serie A", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Inter Milan", "Serie A", "Nike", "https://www.footballkitarchive.com/nike-kits-2025-26-b726/"],
  ["AC Milan", "Serie A", "Puma", "https://www.footballkitarchive.com/puma-kits-2025-26-b846/"],
  ["SSC Napoli", "Serie A", "EA7", "https://jerseysarchive.com/seasons/2025"],
  ["AS Roma", "Serie A", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["FC Bayern München", "Bundesliga", "adidas", "https://www.footballkitarchive.com/adidas-kits-2025-26-b28/"],
  ["Borussia Dortmund", "Bundesliga", "Puma", "https://www.footballkitarchive.com/puma-kits-2025-26-b846/"],
  ["Bayer 04 Leverkusen", "Bundesliga", null, null],
  ["Paris Saint-Germain", "Ligue 1", "Nike", "https://www.footballkitarchive.com/nike-kits-2025-26-b726/"]
];


const homeFrontImageByClub: Record<string, string> = {
  "Arsenal FC": "https://derbisport.shop/cdn/shop/files/IMG_7603.jpeg?v=1747643475",
  "Manchester United": "https://www.soccervillage.com/mm5/graphics/00000001/1/ji7428_g01_960x960.jpg",
  "Chelsea FC": "https://thumblr.uniid.it/product/392844/aae9f75cbbe0.jpg?format=webp&q=75&width=3840",
  "Liverpool FC": "https://cdn.media.amplience.net/i/frasersdev/37723108_o.jpg?v=20251008173024",
  "Manchester City": "https://www.tudnfanshop.com/cdn/shop/files/TLA_7ceb9a4b-a9c3-468b-9e3e-f7582510c465.png?crop=center&height=1200&v=1747066328&width=1200",
  "Tottenham Hotspur": "https://img.fantaskycdn.com/7d89976c81b535ca542d53a7fdc44778.jpeg",
  "Aston Villa": "https://www.prosoccer.com/cdn/shop/files/adidas-2025-26-aston-villa-mens-authentic-home-soccer-jersey-9103315.webp?v=1767643331&width=1946",
  "FC Barcelona": "https://intersport-de.imgdn.net/fsi/server?effects=Pad%28cc%2Cffffff%29&height=800&source=marktplatz%2Fproduktiv%2F156%2FHJ4590%2FHJ4590_456_BILD01_20250702.jpeg&type=image&width=800",
  "Real Madrid": "https://www.univers-du-foot.com/media/catalog/product/cache/1/image/9df78eab33525d08d6e5fb8d27136e95/2005665000004_1.jpg",
  "Atlético de Madrid": "https://shop.kitstown.com/media/catalog/product/cache/1/9df78eab33525d08d6e5fb8d27136e95/h/j/hj4541-614_f.jpg",
  "Juventus FC": "https://planetfoot.com/cdn/shop/files/Maillot-Juventus-Turin-Domicile-homme-2025_26-Blanc1.webp?v=1749412808",
  "Inter Milan": "https://cdn.awsli.com.br/2500x2500/2842/2842756/produto/359545632/inter--4--k29tc6klug.png",
  "AC Milan": "https://www.foot.fr/142216-large_default/maillot-milan-ac-domicile-2025-26.jpg",
  "SSC Napoli": "https://thumblr.uniid.it/product/429972/f83c0dd5cc18.jpg",
  "AS Roma": "https://cdn1.uksoccershop.com/images/re_1753330772_2025-2026-roma-adidas-home-football-shirt.jpg",
  "FC Bayern München": "https://www.unisportsoccer.com/cdn/shop/files/3sWRxlnd_RED.png?v=1767970184&width=1500",
  "Borussia Dortmund": "https://cdn02.plentymarkets.com/n09lkatk5k0k/item/images/16492/full/Puma-BVB-Borussia-Dortmund-Home-Trikot-25-26-Herren-16492_1.jpg",
  "Bayer 04 Leverkusen": "https://www.classicfootballshirts.co.uk/pub/media/catalog/product/1/9/198686059884-1_quwynytdwot6pyvg.jpg",
  "Paris Saint-Germain": "https://stefanssoccer.com/cdn/shop/files/AURORA_HJ4593-411_PHSFH001-2000_clipped_rev_1.png?v=1759957073",
};

export const season2025KitArchive: KitArchiveRecord[] = clubRows.flatMap(([club, league, manufacturer, manufacturerSource]) =>
  (["Home", "Away", "Third", "Goalkeeper"] as const).map((kitType) => ({
    id: club.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-2025-26-" + kitType.toLowerCase(),
    club,
    league,
    season: "2025/26" as const,
    kitType,
    manufacturer,
    manufacturerSource,
    shirtSponsor: null,
    frontImage: kitType === "Home" ? homeFrontImageByClub[club] ?? null : null,
    backImage: null,
    frontImageStatus: kitType === "Home" && homeFrontImageByClub[club] ? "published" as const : "pending" as const,
    backImageStatus: "pending" as const,
    imageRightsStatus: kitType === "Home" && homeFrontImageByClub[club] ? "reference-only" as const : "not-cleared" as const
  }))
);

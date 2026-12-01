export type KitType = "Home" | "Away" | "Third" | "Goalkeeper";
export type KitArchiveRecord = {
  id: string;
  club: string;
  league: string;
  season: string;
  kitType: KitType;
  manufacturer: string | null;
  manufacturerSource: string | null;
  shirtSponsor: string | null;
  frontImage: string | null;
  backImage: string | null;
  frontImageStatus: "pending" | "published";
  backImageStatus: "pending" | "published";
  imageRightsStatus: "not-cleared" | "reference-only" | "cleared";
  sourcePage: string;
  storeProductId: string | null;
};

const clubRows: Array<[string, string, string]> = [
  ["Arsenal FC", "Premier League", "https://afc-archive.com/kits"],
  ["Manchester United", "Premier League", "https://www.footballkitarchive.com/manchester-united-kits-t26/"],
  ["Chelsea FC", "Premier League", "https://www.footballkitarchive.com/chelsea-fc-kits-t15/"],
  ["Liverpool FC", "Premier League", "https://www.footballkitarchive.com/liverpool-fc-kits-t12/"],
  ["Manchester City", "Premier League", "https://www.footballkitarchive.com/manchester-city-kits-t7/"],
  ["Tottenham Hotspur", "Premier League", "https://www.footballkitarchive.com/tottenham-hotspur-kits-t22/"],
  ["Aston Villa", "Premier League", "https://www.footballkitarchive.com/aston-villa-kits/"],
  ["FC Barcelona", "La Liga", "https://www.footballkitarchive.com/fc-barcelona-kits-t6/"],
  ["Real Madrid", "La Liga", "https://www.footballkitarchive.com/real-madrid-kits-t16/"],
  ["Atlético de Madrid", "La Liga", "https://www.footballkitarchive.com/atletico-madrid-kits-t27/"],
  ["Juventus FC", "Serie A", "https://www.footballkitarchive.com/juventus-fc-kits-t21/"],
  ["Inter Milan", "Serie A", "https://www.footballkitarchive.com/inter-milan-kits-t41/"],
  ["AC Milan", "Serie A", "https://www.footballkitarchive.com/ac-milan-kits-t39/"],
  ["SSC Napoli", "Serie A", "https://www.footylogos.com/kits/napoli-history"],
  ["AS Roma", "Serie A", "https://www.footballkitarchive.com/as-roma-kits-t30/"],
  ["FC Bayern München", "Bundesliga", "https://www.footballkitarchive.com/bayern-munich-kits-t3/"],
  ["Borussia Dortmund", "Bundesliga", "https://www.footballkitarchive.com/borussia-dortmund-kits-t4/"],
  ["Bayer 04 Leverkusen", "Bundesliga", "https://www.footballkitarchive.com/bayer-04-leverkusen-kits/"],
  ["Paris Saint-Germain", "Ligue 1", "https://www.footballkitarchive.com/paris-saint-germain-kits-t32/"]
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
  "Paris Saint-Germain": "https://stefanssoccer.com/cdn/shop/files/AURORA_HJ4593-411_PHSFH001-2000_clipped_rev_1.png?v=1759957073"
};

const manufacturerByClub: Record<string, string | null> = {
  "Arsenal FC": "adidas",
  "Manchester United": "adidas",
  "Chelsea FC": "Nike",
  "Liverpool FC": "adidas",
  "Manchester City": "Puma",
  "Tottenham Hotspur": "Nike",
  "Aston Villa": "adidas",
  "FC Barcelona": "Nike",
  "Real Madrid": "adidas",
  "Atlético de Madrid": null,
  "Juventus FC": "adidas",
  "Inter Milan": "Nike",
  "AC Milan": "Puma",
  "SSC Napoli": "EA7",
  "AS Roma": "adidas",
  "FC Bayern München": "adidas",
  "Borussia Dortmund": "Puma",
  "Bayer 04 Leverkusen": null,
  "Paris Saint-Germain": "Nike"
};
export const archiveSeasonOptions = ["1998/99","1999/00","2000/01","2001/02","2002/03","2003/04","2004/05","2005/06","2006/07","2007/08","2008/09","2009/10","2010/11","2011/12","2012/13","2013/14","2014/15","2015/16","2016/17","2017/18","2018/19","2019/20","2020/21","2021/22","2022/23","2023/24","2024/25","2025/26","2026/27"];
export const archiveKitTypes: KitType[] = ["Home", "Away", "Third", "Goalkeeper"];

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const createRecord = (club: string, league: string, sourcePage: string, season: string, kitType: KitType): KitArchiveRecord => {
  const isCurrentHome = season === "2025/26" && kitType === "Home";
  const frontImage = isCurrentHome ? homeFrontImageByClub[club] ?? null : null;
  return {
    id: `${slug(club)}-${season.replace("/", "-")}-${kitType.toLowerCase()}`,
    club,
    league,
    season,
    kitType,
    manufacturer: isCurrentHome ? manufacturerByClub[club] ?? null : null,
    manufacturerSource: isCurrentHome ? sourcePage : null,
    shirtSponsor: null,
    frontImage,
    backImage: null,
    frontImageStatus: frontImage ? "published" : "pending",
    backImageStatus: "pending",
    imageRightsStatus: frontImage ? "reference-only" : "not-cleared",
    sourcePage,
    storeProductId: isCurrentHome ? `${slug(club)}-home` : null
  };
};

export const archiveClubCount = clubRows.length;
export const archiveRecordCount = archiveSeasonOptions.length * archiveClubCount * archiveKitTypes.length;

export const kitArchive: KitArchiveRecord[] = archiveSeasonOptions.flatMap(season =>
  clubRows.flatMap(([club, league, sourcePage]) =>
    archiveKitTypes.map(kitType => createRecord(club, league, sourcePage, season, kitType))
  )
);

export const season2025KitArchive = kitArchive.filter(record => record.season === "2025/26");

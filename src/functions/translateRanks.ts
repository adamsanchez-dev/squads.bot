export const translateRanks = ({
  rank,
  lang,
  withNumber = true,
}: {
  rank: string;
  lang: "es" | "en";
  withNumber?: boolean;
}) => {
  // Example rank translations
  // rank "gold-4" in Spanish is "Oro 4"
  // rank "gold-4" in English is "Gold 4"
  // Take the rank and split it into two parts
  const rankParts = rank.split("-");
  // The first part is the rank name, the second part is the rank number
  const rankName = rankParts[0];
  const rankNumber = rankParts?.[1];
  // Translate only the rank name
  const rankTranslations: { [lang: string]: { [key: string]: string } } = {
    es: {
      unranked: "Sin rango",
      copper: "Cobre",
      bronze: "Bronce",
      silver: "Plata",
      gold: "Oro",
      emerald: "Esmeralda",
      platinum: "Platino",
      diamond: "Diamante",
      champion: "Champion",
    },
    en: {
      unranked: "Unranked",
      copper: "Copper",
      bronze: "Bronze",
      silver: "Silver",
      gold: "Gold",
      emerald: "Emerald",
      platinum: "Platinum",
      diamond: "Diamond",
      champion: "Champion",
    },
  };
  // Check if the rank name exists in the translations
  const translatedRankName = rankTranslations[lang][rankName];
  if (!translatedRankName) {
    throw new Error(`Rank ${rankName} not found in translations`);
  }
  // Return the translated rank
  return rankName === "champion" || rankName === "unranked"
    ? `${translatedRankName}`
    : `${translatedRankName} ${withNumber ? rankNumber : ""}`;
};

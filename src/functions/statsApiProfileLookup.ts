export const statsApiProfileLookup = async ({
  displayName,
  platform,
}: {
  displayName: string;
  platform: string;
}) => {
  if (!process.env.STATS_API_URL || !process.env.STATS_API_KEY) {
    throw new Error("STATS_API_URL y STATS_API_KEY deben estar definidos en las variables de entorno");
  }
  
  // Codificar el displayName para manejar caracteres especiales correctamente
  const encodedDisplayName = encodeURIComponent(displayName);
  const url = `${process.env.STATS_API_URL}/profiles/lookup?displayName=${encodedDisplayName}&platform=${platform}`;
  
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  
  if (!response.ok) {
    throw new Error(`Error en la API: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  return data;
};

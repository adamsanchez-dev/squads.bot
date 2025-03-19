import { IGameProfile, IRainbowSixProfile } from "interfaces/IGameProfile";
import { API_URL, getHeaders } from "./config";

export async function fetchUbisoftData(username: String): Promise<IRainbowSixProfile[]> {
  try {
    const response = await fetch(`${API_URL}/profiles/lookup?displayName=${username}&platform=uplay `, {
      method: "GET",
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}
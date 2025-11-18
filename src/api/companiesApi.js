export async function fetchCompanies() {
  const response = await fetch("/companies.json");
  if (!response.ok) {
    throw new Error("Failed to load companies");
  }
  const data = await response.json();
  return data;
}

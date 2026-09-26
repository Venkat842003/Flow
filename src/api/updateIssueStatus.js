import { apiFetch } from "./api";

export default async function updateIssuestatus(id, activeStatus) {
  const response = await apiFetch(`/issues/${id}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ activeStatus }),
  });
   if (!response.ok) {
    throw new Error("Failed to update issue");
  }
  return response.json();
}

import { apiFetch } from "./api";

export default async function updateIssue(id, description) {
  const response = await apiFetch(`/issues/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ description }),
  });
   if (!response.ok) {
    throw new Error("Failed to update issue");
  }
  return response.json();
}

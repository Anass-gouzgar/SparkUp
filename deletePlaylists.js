// One-off maintenance script: deletes every playlist document.
// Run with: node --env-file=.env.local deletePlaylists.js
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require("@sanity/client");

const { NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_WRITE_TOKEN } =
  process.env;

if (!NEXT_PUBLIC_SANITY_PROJECT_ID || !NEXT_PUBLIC_SANITY_DATASET || !SANITY_WRITE_TOKEN) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET or SANITY_WRITE_TOKEN. " +
      "Run with: node --env-file=.env.local deletePlaylists.js"
  );
  process.exit(1);
}

const client = createClient({
  projectId: NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-11-05",
  useCdn: false,
  token: SANITY_WRITE_TOKEN, // needs delete permissions
});

async function deleteAllPlaylists() {
  try {
    // Fetch all playlist documents
    const playlists = await client.fetch('*[_type == "playlist"]');
    if (playlists.length === 0) {
      console.log("No playlists found to delete.");
      return;
    }

    // Create delete operations for each playlist
    const deleteOps = playlists.map((playlist) => client.delete(playlist._id));

    // Execute all delete operations in parallel
    await Promise.all(deleteOps);
    console.log("All playlist documents have been deleted.");
  } catch (error) {
    console.error("Error deleting playlists:", error);
  }
}

deleteAllPlaylists();

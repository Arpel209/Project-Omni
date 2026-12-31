# Hosting on Vercel

Use a personal Hobby account for personal noncommercial use. Import Arpel209/Project-Omni at https://vercel.com/new with GitHub access limited to this repository. Select Other and leave the repository root as the project root. Keep the build and output overrides off so vercel.json controls both. No environment variables or API keys are required.

The production domain can be public. Only proceed if sharing the public-source dashboard is acceptable. Search indexing is discouraged, not blocked by authentication. Never put confidential data in the dashboard. For restricted access, enable and verify access control before storing private information.

After deployment, verify the deployed commit matches GitHub main, open the URL in Chrome, switch properties, check the slider and open a source. Check /AGENTS.md returns 404. Browser notes belong to the specific origin and do not migrate between domains. Check the Git settings for automatic production builds from main.

To recover, revert the offending commit with a reviewed Git change or roll back to a known working Vercel deployment and reconcile main. Never reset someone else's branch.

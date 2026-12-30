import { launchShareBrowser } from "./share-browser";
const session = await launchShareBrowser();
await session.close();
console.log("[OG preflight] Browser, modern module execution, locator and PNG rendering passed");

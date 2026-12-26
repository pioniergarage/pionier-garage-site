import { useEffect, useState } from "react";
import type { StartupDetailData, StartupItem } from "./types";
import StartupExplorer from "./StartupExplorer";
import StartupDetail from "./StartupDetail";
import { pb } from "../../lib/pocketbase";
import type { Locale } from "../../utils/i18n";

export interface Props {
    startups: StartupItem[];
    locale?: Locale;
}

// The ID comes from the URL and ends up in a filter and an API path.
const STARTUP_ID = /^[A-Za-z0-9_-]+$/;

export default function Startups({ startups, locale = "en" }: Props) {

    const [startup, setStartup] = useState<StartupDetailData | undefined>(undefined);
    useEffect(() => {
        // 1. Move the fetch logic inside a dedicated handler
        const handleHashChange = async () => {
            const id = window.location.hash.slice(1);

            if (!STARTUP_ID.test(id)) {
                setStartup(undefined);
                return;
            }

            try {
                let startup: StartupItem | undefined = undefined;

                try {
                    startup = await pb.collection<StartupItem>("startups").getFirstListItem(pb.filter("externalId = {:id}", { id }));
                    console.log(startup!.name);
                } catch (err) {
                    // PocketBase throws a 404 error if no record matches the query
                    console.error("Startup not found in PocketBase");
                }

                // Call the custom PocketBase proxy route using the PB SDK
                // This automatically includes the user's auth token if they are logged in
                const startup_raw = await pb.send(`/api/pitchload/startups/${id}`, {
                    method: 'GET'
                });

                // Note: pb.send() typically returns the parsed JSON directly. 
                // Ensure your custom route actually nests the response inside a 'data' property.
                const details = startup_raw.data as StartupDetailData;

                if (startup != null) {
                    // Assign values from 'startup' to undefined entries in details
                    for (const [key, value] of Object.entries(startup)) {
                        if ((details as any)[key] === undefined) {
                            (details as any)[key] = value;
                        }
                    }
                }

                setStartup(details);
                console.log("Startup ", details);

            } catch (err) {
                console.error("Failed to fetch startup details:", err);
                setStartup(undefined);
            }
        };

        // 2. Call it immediately on mount to check initial URL
        handleHashChange();

        // 3. Set up an event listener to catch future hash changes
        window.addEventListener("hashchange", handleHashChange);

        // 4. Clean up the listener when the component unmounts
        return () => {
            window.removeEventListener("hashchange", handleHashChange);
        };
    }, []);

    return (startup != undefined ? <StartupDetail startup={startup} locale={locale} /> : <StartupExplorer startups={startups} locale={locale} />)
}

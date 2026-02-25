import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent } from '@clerk/nextjs/server'
import { fetchMutation } from "convex/nextjs";
import { api } from "../../../../../convex/_generated/api";

export async function POST(req: Request) {
    // You can find this in the Clerk Dashboard -> Webhooks -> choose the endpoint
    // I will ask the user to add this environment variable
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

    if (!WEBHOOK_SECRET) {
        throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local')
    }

    // Get the headers
    const headerPayload = await headers()
    const svix_id = headerPayload.get('svix-id')
    const svix_timestamp = headerPayload.get('svix-timestamp')
    const svix_signature = headerPayload.get('svix-signature')

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error occured -- no svix headers', {
            status: 400,
        })
    }

    // Get the body
    const payload = await req.json()
    const body = JSON.stringify(payload)

    // Create a new Svix instance with your secret.
    const wh = new Webhook(WEBHOOK_SECRET)

    let evt: WebhookEvent

    // Verify the payload with the headers
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent
    } catch (err) {
        console.error('Error verifying webhook:', err)
        return new Response('Error occured', {
            status: 400,
        })
    }

    const { id } = evt.data
    const eventType = evt.type
    console.log(`Webhook with and ID of ${id} and type of ${eventType}`)

    if (eventType === 'user.created' || eventType === 'user.updated') {
        const { id, first_name, last_name, image_url, email_addresses } = evt.data
        const name = `${first_name || ""} ${last_name || ""}`.trim() || "Anonymous"
        const email = email_addresses && email_addresses[0]?.email_address || ""

        try {
            const issuerUrl = process.env.CLERK_ISSUER_URL || "https://premium-sculpin-81.clerk.accounts.dev";
            await fetchMutation(api.users.webhookStore, {
                tokenIdentifier: `${issuerUrl}|${id}`,
                name,
                email,
                image: image_url,
            });
            console.log("Successfully stored user in Convex!");
        } catch (err) {
            console.error("Failed to store user in Convex:", err);
        }
    }

    return new Response('', { status: 200 })
}

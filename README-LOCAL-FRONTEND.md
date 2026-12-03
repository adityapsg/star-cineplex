# Star Cineplex — standalone frontend

## Run it
1. Extract the project folder.
2. Open a terminal inside `star-cineplex`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local Vite URL shown in the terminal.

## What runs locally
- Movie catalogue, genre filters, search and featured-film slider.
- Theatre/showtime selection.
- Seat selection and local booked-seat state.
- Booking confirmation and ticket details.
- Bookings are stored in this browser's `localStorage` under `starcineplex-bookings-v2`.

No .NET API is called by the updated booking flow. The old API service files are not imported by the active pages.

## ElevenLabs widget (optional)
The supplied source ZIP did not contain an ElevenLabs chatbot integration or Agent ID. To connect your existing ElevenLabs Conversational AI agent:
1. Create `.env` in the project root.
2. Add `VITE_ELEVENLABS_AGENT_ID=your_agent_id`.
3. Restart `npm run dev`.

The widget appears only when the Agent ID is configured. Never put a private API key in frontend code. The widget is a conversational interface; to let it create real bookings, connect its tools to your future Node backend.

## Important demo-mode limitation
This is a frontend-only prototype. Local bookings are stored in the browser and are not shared between devices or users. `localStorage` cannot provide production-safe seat locking, payment processing, or concurrency protection. When you build the Node backend, replace the local booking service with server-side availability checks, atomic seat reservation, idempotency keys and payment verification.

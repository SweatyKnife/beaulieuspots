## Project rules
- Location data goes through `LocationRepository` and cached Cloud queries, so UI code stays independent of storage.
- Temporary admin mutations verify ADMIN_PASSCODE server-side before loading the privileged client; replace this setup gate with authenticated roles before launch.
- Community writes use public insert-only RLS, a device voter UUID, and an atomic database vote-count trigger to prevent duplicate device votes.
- Walking requests run through a same-origin server function with bounded timeouts; never draw a straight line as a walking route.
- Realtime listens for public location inserts/updates and active-spot reports; bounded periodic refresh also removes deleted public locations.

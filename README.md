# Main Match

A playroom of party games. Everyone joins from their phone with a link, and the first to sit down picks the games. No accounts.

## Run it

```
npm install
npm run dev
```

1. Open the app. It opens a room and shows the lobby.
2. Click the QR code to open a player in a new tab. Repeat for each player.
3. In the first player's tab, press "Everyone's in", then choose a game and start it. Remove One, Same or Different and Flags Around the World can be played so far, and all need at least two players.

Without Firebase, only tabs of the same browser can join. To play with real phones, set it up once:

## Set up Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. **Authentication > Sign-in method:** turn on **Anonymous**. Players never see a login.
3. **Realtime Database:** create a database in locked mode.
4. **Project settings > Your apps:** add a web app. Copy `.env.example` to `.env.local` and fill in its values.
5. Publish the security rules:

    ```
    npx firebase-tools login
    npx firebase-tools deploy --only database --project <your-project-id>
    ```

6. Run `npm run dev -- --host` and open the **Network** address it prints, not localhost. The QR code then works for phones on the same wifi.

## Add a game

See [FRONTEND_CONVENTIONS.md](./FRONTEND_CONVENTIONS.md), section 4. `src/games/remove-one/` is a full game to use as the example.

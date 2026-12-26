const list = new Intl.ListFormat('en');

/** "Ana", "Ana and Ben" or "Ana, Ben, and Cal". */
export const joinNames = (players: { name: string }[]) => list.format(players.map((player) => player.name));

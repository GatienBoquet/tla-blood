// Deleting the song that is playing leaves `current` pointing at nothing.
type Id = 1 | 2;
let songs: { id: Id; title: string }[] = [
  { id: 1, title: "one" },
  { id: 2, title: "two" },
];
let current: Id = 1;

export const play = (id: Id) => {
  if (songs.some((s) => s.id === id)) current = id;
};

export const remove = (id: Id) => {
  if (songs.length > 1) songs = songs.filter((s) => s.id !== id);
};

export const nowPlaying = () => songs.find((s) => s.id === current)!.title;

/** Stills of a room from anywhere, to plan a shot: window.survey(room, [[from], [to], fov][], js). */
import { open, type Any } from './stage';
(window as Any).start = async (o: Any) => {
  const set = await open(o);
  const photo = o.photo ? await set.painting() : null;
  if (o.room) await set.place(o.room, photo);
  if (o.js) await new Function('set', `return (async () => {${o.js}})()`)(set);
  for (const [from, to, fov] of o.cams) {
    set.cam = { from, to, fov };
    set.step();
    await (window as Any).frame(set.canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  }
};

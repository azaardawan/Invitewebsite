/** E2E fixture: a song for a paid museum order whose package has none, chosen by the owner. Env INVITATION. */
import { closeDb, db } from '../../src/server/db/client';
import { createMusicTrack } from '../../src/server/catalog/music';
import { changeInvitationMusic } from '../../src/server/invitation/admin';
import { storeAudio } from '../../src/server/media/assets';

try {
  const actor = { adminId: null, ipHash: null };
  const frame = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x64]), Buffer.alloc(413)]);
  const audio = await storeAudio(db(), Buffer.concat(Array.from({ length: 170 }, () => frame)), { uploadedBy: null });
  const track = await createMusicTrack(db(), { title: `museum-song-${audio.id.slice(0, 6)}`, assetId: audio.id }, actor);
  await changeInvitationMusic(db(), process.env.INVITATION!, { musicTrackId: track.id, reason: 'e2e song' }, actor);
  console.log('{}');
} finally {
  await closeDb();
}

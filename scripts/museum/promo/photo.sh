#!/bin/sh
# The sample photo for the painting: the same two, an arm round each other (room 14's own pose) by the lit trees of the
# Christmas garden. sh photo.sh <out folder> -> <out folder>/couple0.jpg
cd "$(dirname "$0")/../../.." && node scripts/museum/promo/survey.cjs "$1/couple" '{"room":11,"width":1920,"height":1440,"js":"const st = set.stage; await set.run(st.glide(\"performance\", 0), 40); st.roam.stand(0, 0, 0); st.side = 1; st.second.visible = true; st.couple.glance = 0; st.nestled(1, 0, 0); st.couple.gaze = { other: 0, at: st.pair.position.clone().set(0.5, 1.5, 2.9), w: 1 };","cams":[[[0.62, 1.5, 2.75], [-0.13, 1.46, 0], 24.5]]}'

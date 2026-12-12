/** E2E: a print page's token (src/server/documents/tokens.ts) for `kind` and an invitation, valid for an hour. */
import { printToken } from '../../src/server/documents/tokens';
import type { RenderKind } from '../../src/server/documents/tokens';

console.log(printToken(process.argv[2] as RenderKind, process.argv[3]!, 3600));

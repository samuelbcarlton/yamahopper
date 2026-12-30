import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { quantize } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).setLogger(new Logger(Logger.Verbosity.ERROR));
export async function pack(input) {
  const doc = await io.readBinary(input);
  // Leave UVs unquantized so the small instrument labels stay aligned.
  const opt = { quantizePosition: 16, quantizeNormal: 8, pattern: /^(POSITION|NORMAL|TANGENT)$/ };
  await doc.transform(quantize(opt));
  return io.writeBinary(doc);
}

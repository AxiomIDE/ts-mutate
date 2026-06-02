// package: axiom_official.mutation_demo_messages
// file: pulse.proto

import * as jspb from "google-protobuf";

export class Pulse extends jspb.Message {
  getText(): string;
  setText(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): Pulse.AsObject;
  static toObject(includeInstance: boolean, msg: Pulse): Pulse.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: Pulse, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): Pulse;
  static deserializeBinaryFromReader(message: Pulse, reader: jspb.BinaryReader): Pulse;
}

export namespace Pulse {
  export type AsObject = {
    text: string,
  }
}

